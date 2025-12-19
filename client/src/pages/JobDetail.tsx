import { useRoute } from "wouter";
import { useJob } from "@/hooks/use-jobs";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { TerminalView } from "@/components/TerminalView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, FileText, BarChart3, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Plot from "react-plotly.js";

// Define output file structure based on expected backend response
interface OutputFiles {
  [filename: string]: string; // filename -> path/url
}

export default function JobDetail() {
  const [, params] = useRoute("/jobs/:id");
  const jobId = parseInt(params?.id || "0");
  const { data: job, isLoading, error } = useJob(jobId);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
        <Skeleton className="h-20 w-1/3" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[400px] w-full" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Job Not Found</h2>
        <p className="text-muted-foreground mt-2">The job you are looking for does not exist or failed to load.</p>
        <Button className="mt-6" onClick={() => window.location.href = "/"}>Back to Home</Button>
      </div>
    );
  }

  const outputFiles = job.outputFiles as OutputFiles | null;
  const charts = job.validationCharts as any;

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <PageHeader 
          title={`Job #${job.id}`}
          subtitle="Pipeline execution details and results"
          backTo="/"
          action={
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:inline">Status:</span>
              <StatusBadge status={job.status} className="text-sm px-3 py-1" />
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content: Terminal & Charts */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Terminal Section */}
            <section>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Execution Log
              </h2>
              <TerminalView logs={job.logs} />
            </section>

            {/* Charts Section - Only show if charts exist */}
            {charts && job.status === 'completed' && (
              <section className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Validation Analysis
                </h2>
                <div className="grid grid-cols-1 gap-6">
                  {/* Assuming charts is an object or array of plot configs. 
                      Since schema says jsonb, we need to adapt based on actual shape. 
                      Here we assume it's an array of Plotly data/layout objects. */}
                  
                  {Array.isArray(charts) ? charts.map((chartData: any, idx: number) => (
                    <Card key={idx} className="overflow-hidden shadow-sm">
                      <CardHeader className="bg-card border-b py-4">
                        <CardTitle className="text-base font-medium">Chart {idx + 1}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4">
                        <div className="w-full h-[300px] bg-white rounded-md flex items-center justify-center">
                          <Plot
                            data={chartData.data}
                            layout={{ 
                              ...chartData.layout, 
                              width: undefined, 
                              height: 300,
                              autosize: true,
                              margin: { t: 20, r: 20, b: 40, l: 40 }
                            }}
                            useResizeHandler={true}
                            style={{ width: "100%", height: "100%" }}
                            config={{ displayModeBar: false }}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  )) : (
                    // Fallback if charts is just raw JSON
                    <Card>
                      <CardContent className="p-6">
                        <pre className="text-xs bg-muted p-4 rounded overflow-auto max-h-60">
                          {JSON.stringify(charts, null, 2)}
                        </pre>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar: Downloads & Info */}
          <div className="space-y-6">
            
            <Card className="shadow-lg border-t-4 border-t-primary">
              <CardHeader>
                <CardTitle className="text-lg">Generated Artifacts</CardTitle>
              </CardHeader>
              <CardContent>
                {job.status === 'completed' && outputFiles ? (
                  <div className="space-y-3">
                    {Object.entries(outputFiles).map(([filename, url]) => (
                      <a 
                        key={filename}
                        href={url} // In real app, this might need a /api prefix if relative
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted hover:border-primary/50 transition-all group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{filename}</p>
                            <p className="text-xs text-muted-foreground">CSV Document</p>
                          </div>
                        </div>
                        <Download className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </a>
                    ))}
                  </div>
                ) : job.status === 'failed' ? (
                   <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm text-center">
                     Artifact generation failed. Check logs for details.
                   </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center space-y-3">
                    <Loader2 className="w-8 h-8 text-primary/30 animate-spin" />
                    <p className="text-sm text-muted-foreground">Waiting for completion...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  Job Metadata
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Job ID</span>
                  <span className="font-mono font-medium">{job.id}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Created At</span>
                  <span className="font-medium">
                    {job.createdAt ? new Date(job.createdAt).toLocaleString() : '-'}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Output Files</span>
                  <span className="font-medium">
                    {outputFiles ? Object.keys(outputFiles).length : 0}
                  </span>
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}
