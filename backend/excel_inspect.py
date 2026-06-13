import pandas as pd
from pathlib import Path

p = Path(r'c:\Users\USER\Documents\Website RAB\rap-application\RAB Otomatis V2-2025.xlsb')
print('path exists', p.exists())
print('suffix', p.suffix)
print('sheet names', pd.ExcelFile(p, engine='pyxlsb').sheet_names)

checks = [
    ('BAHAN', [3, 5]),
    ('UPAH', [3, 5]),
    ('AHSP', [8, 10]),
    ('HSP', [3, 6]),
]

for name, rows in checks:
    df = pd.read_excel(p, sheet_name=name, engine='pyxlsb', header=None, nrows=max(rows) + 5)
    print('===', name)
    for idx in rows:
        if idx < len(df):
            row = df.iloc[idx].tolist()
            print('row', idx, [(i, None if pd.isna(x) else str(x).strip()) for i, x in enumerate(row) if not pd.isna(x)])
    print()
