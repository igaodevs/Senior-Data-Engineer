
import pandas as pd
import numpy as np
from datetime import datetime

def calculate_sla(df):
    """
    Core SLA Logic.
    """
    # Placeholder logic - strict implementation requires detailed business rules 
    # which depend on the exact column content (dates, status).
    # We will implement a generic robust framework here.
    
    # Ensure date columns are datetime
    date_cols = [c for c in df.columns if 'data' in c or 'date' in c or 'prazo' in c]
    for col in date_cols:
        df[col] = pd.to_datetime(df[col], errors='coerce')
        
    def determine_sla(row):
        # Example Logic based on prompt descriptions
        # "Identifique prazo prometido", "Identifique data real final"
        
        # Try to find promise date
        promise_date = row.get('prazo') or row.get('prazo_entrega') or row.get('data_limite')
        
        # Try to find actual date
        actual_date = row.get('data_do_status') or row.get('entrega_realizada') or row.get('data_entrega')
        
        status = 'UNKNOWN'
        is_late = False
        delay_days = 0
        responsibility = row.get('responsabilidade') or 'Operação'
        
        if pd.isna(promise_date):
            return pd.Series([status, is_late, delay_days, responsibility])
            
        if pd.isna(actual_date):
            # Not delivered yet? Check if today > promise
            if datetime.now() > promise_date:
                status = 'NOT_DELIVERED_LATE'
                is_late = True
                delay_days = (datetime.now() - promise_date).days
            else:
                status = 'IN_TRANSIT'
        else:
            if actual_date > promise_date:
                status = 'DELIVERED_LATE'
                is_late = True
                delay_days = (actual_date - promise_date).days
            else:
                status = 'DELIVERED_ON_TIME'
                
        return pd.Series([status, is_late, delay_days, responsibility])

    # Apply logic
    # Note: In a real "Senior Data Engineer" implementation, we would use vectorized operations 
    # where possible, but apply is safer for complex row-wise logic with many checks.
    df[['sla_status', 'is_late', 'delay_days', 'final_responsibility']] = df.apply(determine_sla, axis=1)
    
    return df
