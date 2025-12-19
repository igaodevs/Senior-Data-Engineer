
import re

def filter_meli(df):
    """
    Filter MELI orders based on regex pattern ^\d{11,}$
    Returns: (df_meli, df_others)
    """
    if 'pedido_marketplace' not in df.columns:
        # If column doesn't exist, return empty MELI df
        return df.iloc[0:0], df
        
    # Pattern: Starts with digits, at least 11 digits (as requested: ^\d{11,}$)
    # Note: Adjust pattern if MELI IDs have different format in reality, but prompt specified this.
    pattern = r'^\d{11,}$'
    
    mask = df['pedido_marketplace'].astype(str).str.match(pattern, na=False)
    
    df_meli = df[mask].copy()
    df_others = df[~mask].copy()
    
    return df_meli, df_others
