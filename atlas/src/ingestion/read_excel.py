
import pandas as pd
import warnings

def read_excel(file_path):
    warnings.simplefilter(action='ignore', category=UserWarning) # Suppress openpyxl warnings
    try:
        # Read all columns, convert to string initially to avoid type inference issues
        df = pd.read_excel(file_path, dtype=str)
        return df
    except Exception as e:
        raise Exception(f"Error reading file {file_path}: {str(e)}")
