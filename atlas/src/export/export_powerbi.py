
import pandas as pd
import os

def export_to_csv(df_final, metrics, output_dir, job_id):
    files_map = {}
    
    # 1. Base Canônica
    base_filename = f"atlas_base_pedidos_{job_id}.csv"
    base_path = f"{output_dir}/{base_filename}"
    df_final.to_csv(base_path, index=False)
    files_map["Base Canônica"] = f"atlas/data/outputs/{base_filename}"
    
    # 2. SLA Vendedor
    if 'by_seller' in metrics:
        seller_filename = f"atlas_sla_vendedor_{job_id}.csv"
        metrics['by_seller'].to_csv(f"{output_dir}/{seller_filename}", index=False)
        files_map["SLA Vendedor"] = f"atlas/data/outputs/{seller_filename}"
        
    # 3. SLA Zona
    if 'by_zone' in metrics:
        zone_filename = f"atlas_sla_zona_{job_id}.csv"
        metrics['by_zone'].to_csv(f"{output_dir}/{zone_filename}", index=False)
        files_map["SLA Zona"] = f"atlas/data/outputs/{zone_filename}"
        
    return files_map
