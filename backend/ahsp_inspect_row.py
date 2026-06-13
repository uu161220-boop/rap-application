import pandas as pd
from pathlib import Path
p = Path(r'c:\Users\USER\Documents\Website RAB\rap-application\RAB Otomatis V2-2025.xlsb')
df = pd.read_excel(p, sheet_name='AHSP', engine='pyxlsb', header=None)
for idx in range(1008, 1016):
    row = list(df.iloc[idx].tolist()) + [None] * 20
    print(idx, [None if (x is None or (isinstance(x,float) and pd.isna(x))) else str(x).strip() for x in row[:12]])
