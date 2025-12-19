
import pandas as pd
import numpy as np

def normalize_data(df, source_type):
    # Standardize column names (lowercase, strip, replace spaces)
    df.columns = [str(c).lower().strip().replace(" ", "_") for c in df.columns]
    
    # Common normalization
    df = df.replace({np.nan: None, "nan": None, "NaN": None})
    
    if source_type == "sla":
        # Specific SLA file normalization
        # Columns: data_do_pedido, pedido, status_do_dia, etc.
        if 'pedido' in df.columns:
            df['pedido'] = df['pedido'].astype(str).str.replace(r'\.0$', '', regex=True)
            
    elif source_type == "ops":
        # Specific Ops file normalization
        # Columns: bipagem, pedido_marketplace, etc.
        if 'pedido_marketplace' in df.columns:
            df['pedido_marketplace'] = df['pedido_marketplace'].astype(str).str.replace(r'\.0$', '', regex=True)
            
    return df
