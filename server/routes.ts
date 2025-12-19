
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import multer from "multer";
import path from "path";
import fs from "fs";
import { spawn } from "child_process";

const upload = multer({ dest: "atlas/data/raw/" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Get all jobs
  app.get(api.jobs.list.path, async (req, res) => {
    const jobs = await storage.getJobs();
    res.json(jobs);
  });

  // Get specific job
  app.get(api.jobs.get.path, async (req, res) => {
    const job = await storage.getJob(Number(req.params.id));
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  });

  // Create job (Upload files)
  app.post(api.jobs.create.path, upload.fields([{ name: 'sla_meli' }, { name: 'operacional' }]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      if (!files['sla_meli'] || !files['operacional']) {
        return res.status(400).json({ message: "Both 'sla_meli' and 'operacional' files are required." });
      }

      const slaMeliPath = files['sla_meli'][0].path;
      const operacionalPath = files['operacional'][0].path;

      // Rename files to have extensions (multer saves without ext)
      const slaMeliDest = slaMeliPath + ".xlsx";
      const operacionalDest = operacionalPath + ".xlsx";
      
      fs.renameSync(slaMeliPath, slaMeliDest);
      fs.renameSync(operacionalPath, operacionalDest);

      const job = await storage.createJob({
        status: "pending",
        logs: ["Files uploaded successfully. Queuing job..."],
        outputFiles: {},
        validationCharts: {}
      });

      // Spawn Python process
      // Ensure 'python' or 'python3' is available. In Replit Nix, typically 'python3'.
      const pythonProcess = spawn("python3", [
        "atlas/main.py",
        "--job_id", String(job.id),
        "--sla_meli", slaMeliDest,
        "--operacional", operacionalDest
      ]);

      let logs = job.logs || [];

      pythonProcess.stdout.on("data", async (data) => {
        const message = data.toString().trim();
        console.log(`[Python Job ${job.id}] ${message}`);
        // Append log to DB (in a real app, might want to debounce this)
        // For simplicity, we assume the python script prints JSON or important status updates
        // We'll just read the DB on the frontend.
        // To avoid DB lock/spam, we might not update EVERY line immediately here in this simple implementation,
        // but let's try to update status if we see specific keywords.
      });

      pythonProcess.stderr.on("data", (data) => {
        console.error(`[Python Job ${job.id} ERROR] ${data.toString()}`);
      });

      pythonProcess.on("close", async (code) => {
        console.log(`[Python Job ${job.id}] exited with code ${code}`);
        // The Python script is expected to update the DB directly or we update it here.
        // Since we didn't give the Python script DB access credentials easily (unless we pass env vars),
        // A better approach for this 'lite' build is:
        // Python writes a 'result.json' in the job folder, and we read it here.
        // OR: We just assume success/fail based on code.
        
        const finalStatus = code === 0 ? "completed" : "failed";
        
        // Read results if success
        let outputFiles = {};
        let validationCharts = {};
        let finalLogs = [...logs, `Process exited with code ${code}`];

        if (code === 0) {
            // Assume Python script dumped a JSON result to stdout or a specific file
            // Let's rely on the Python script to write a metadata file
            try {
                const resultsPath = `atlas/data/outputs/job_${job.id}_result.json`;
                if (fs.existsSync(resultsPath)) {
                    const results = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
                    outputFiles = results.output_files;
                    validationCharts = results.validation_charts;
                    finalLogs = [...finalLogs, ...results.logs];
                }
            } catch (e) {
                console.error("Error reading python results:", e);
                finalLogs.push("Error reading results metadata.");
            }
        }

        await storage.updateJob(job.id, {
          status: finalStatus,
          logs: finalLogs,
          outputFiles: outputFiles,
          validationCharts: validationCharts
        });
      });

      res.status(201).json(job);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Serve output files
  app.get("/api/download", (req, res) => {
    const filePath = req.query.path as string;
    if (!filePath || !filePath.startsWith("atlas/data/outputs")) {
        return res.status(400).json({ message: "Invalid path" });
    }
    if (fs.existsSync(filePath)) {
        res.download(filePath);
    } else {
        res.status(404).json({ message: "File not found" });
    }
  });

  return httpServer;
}
