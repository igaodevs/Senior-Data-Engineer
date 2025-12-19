
import pandas as pd

def generate_metrics(df):
    metrics = {}
    
    # Overall SLA
    total = len(df)
    late = df['is_late'].sum()
    metrics['global_sla'] = 1 - (late / total) if total > 0 else 0
    
    # Group by Seller
    if 'vendedor' in df.columns:
        metrics['by_seller'] = df.groupby('vendedor').agg(
            total=('order_id', 'count'),
            late=('is_late', 'sum')
        ).reset_index()
        metrics['by_seller']['sla_pct'] = 1 - (metrics['by_seller']['late'] / metrics['by_seller']['total'])
        
    # Group by Zone
    if 'zona' in df.columns:
        metrics['by_zone'] = df.groupby('zona').agg(
            total=('order_id', 'count'),
            late=('is_late', 'sum')
        ).reset_index()
        metrics['by_zone']['sla_pct'] = 1 - (metrics['by_zone']['late'] / metrics['by_zone']['total'])
        
    return metrics
