
import plotly.express as px
import plotly.utils
import json
import pandas as pd

def generate_charts(df):
    charts = {}
    
    # 1. Vendedores com mais atrasos (Top 10)
    if 'vendedor' in df.columns and 'is_late' in df.columns:
        df_late = df[df['is_late'] == True]
        if not df_late.empty:
            top_late_sellers = df_late['vendedor'].value_counts().head(10).reset_index()
            top_late_sellers.columns = ['Vendedor', 'Atrasos']
            
            fig = px.bar(top_late_sellers, x='Vendedor', y='Atrasos', 
                         title="Top 10 Vendedores com Mais Atrasos",
                         color='Atrasos', color_continuous_scale='Reds')
            
            charts['top_late_sellers'] = json.loads(json.dumps(fig, cls=plotly.utils.PlotlyJSONEncoder))
            
    # 2. Status Distribution
    if 'sla_status' in df.columns:
        status_counts = df['sla_status'].value_counts().reset_index()
        status_counts.columns = ['Status', 'Count']
        
        fig2 = px.pie(status_counts, names='Status', values='Count', title="Distribuição de Status de SLA")
        charts['status_distribution'] = json.loads(json.dumps(fig2, cls=plotly.utils.PlotlyJSONEncoder))
        
    return charts
