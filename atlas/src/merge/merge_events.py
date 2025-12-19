
import pandas as pd

def merge_events(df_sla, df_ops):
    """
    Merge SLA (LogManager) and Ops data.
    Key: Pedido (SLA) == Pedido Marketplace (Ops)
    """
    # Rename for consistency before merge
    df_sla = df_sla.rename(columns={'pedido': 'order_id'})
    df_ops = df_ops.rename(columns={'pedido_marketplace': 'order_id'})
    
    # Merge left (keep all SLA records as base, enrich with Ops) 
    # OR Full Outer if we want to catch Ops without SLA?
    # Prompt says "Consolidar 100% dos dados sem perda". 
    # Let's do Outer Merge to be safe, then flag sources.
    
    df_merged = pd.merge(
        df_sla, 
        df_ops, 
        on='order_id', 
        how='outer', 
        suffixes=('_sla', '_ops'),
        indicator=True
    )
    
    return df_merged
