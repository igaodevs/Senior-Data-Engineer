
import argparse
import sys
import os
import json
import pandas as pd
import traceback
from src.ingestion.read_excel import read_excel
from src.normalization.clean_and_normalize import normalize_data
from src.filters.meli_filter import filter_meli
from src.merge.merge_events import merge_events
from src.sla.sla_engine import calculate_sla
from src.metrics.aggregations import generate_metrics
from src.export.export_powerbi import export_to_csv
from src.visualization.charts_validation import generate_charts

def main():
    parser = argparse.ArgumentParser(description="ATLAS Data Pipeline")
    parser.add_argument("--job_id", type=str, required=True, help="Job ID")
    parser.add_argument("--sla_meli", type=str, required=True, help="Path to SLA MELI Excel")
    parser.add_argument("--operacional", type=str, required=True, help="Path to Operacional Excel")
    
    args = parser.parse_args()
    
    job_id = args.job_id
    logs = []
    
    try:
        logs.append("Starting ATLAS Pipeline...")
        
        # 1. Ingestion
        logs.append("Step 1: Ingestion...")
        df_sla = read_excel(args.sla_meli)
        df_ops = read_excel(args.operacional)
        logs.append(f"Ingested: SLA ({len(df_sla)} rows), Ops ({len(df_ops)} rows)")
        
        # 2. Normalization
        logs.append("Step 2: Normalization...")
        df_sla_clean = normalize_data(df_sla, "sla")
        df_ops_clean = normalize_data(df_ops, "ops")
        
        # 3. Filter MELI
        logs.append("Step 3: MELI Filter...")
        df_meli_ops, df_other_ops = filter_meli(df_ops_clean)
        logs.append(f"MELI Orders identified: {len(df_meli_ops)}")
        
        # 4. Merge
        logs.append("Step 4: Merging Events...")
        df_merged = merge_events(df_sla_clean, df_meli_ops)
        
        # 5. SLA Engine
        logs.append("Step 5: SLA Calculation...")
        df_final = calculate_sla(df_merged)
        
        # 6. Metrics & Rankings
        logs.append("Step 6: Generating Metrics...")
        metrics = generate_metrics(df_final)
        
        # 7. Export
        logs.append("Step 7: Exporting for Power BI...")
        output_dir = "atlas/data/outputs"
        os.makedirs(output_dir, exist_ok=True)
        
        files_map = export_to_csv(df_final, metrics, output_dir, job_id)
        
        # 8. Visualization
        logs.append("Step 8: Generating Charts...")
        charts_json = generate_charts(df_final)
        
        # Save Result Metadata
        result = {
            "job_id": job_id,
            "status": "completed",
            "logs": logs,
            "output_files": files_map,
            "validation_charts": charts_json
        }
        
        with open(f"{output_dir}/job_{job_id}_result.json", "w") as f:
            json.dump(result, f)
            
        print("Pipeline Completed Successfully")
        sys.exit(0)
        
    except Exception as e:
        error_msg = f"Pipeline Failed: {str(e)}\n{traceback.format_exc()}"
        print(error_msg, file=sys.stderr)
        
        # Try to write failure log
        try:
            result = {
                "job_id": job_id,
                "status": "failed",
                "logs": logs + [error_msg],
                "output_files": {},
                "validation_charts": {}
            }
            with open(f"atlas/data/outputs/job_{job_id}_result.json", "w") as f:
                json.dump(result, f)
        except:
            pass
            
        sys.exit(1)

if __name__ == "__main__":
    main()
