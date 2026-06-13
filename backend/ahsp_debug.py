import pandas as pd
from pathlib import Path
from decimal import Decimal

p = Path(r'c:\Users\USER\Documents\Website RAB\rap-application\RAB Otomatis V2-2025.xlsb')
df = pd.read_excel(p, sheet_name='AHSP', engine='pyxlsb', header=None)
for idx in range(len(df)):
    row = list(df.iloc[idx].tolist()) + [None] * 20
    kode = row[4]
    judul = row[5]
    uraian = row[6]
    item_kode = row[7]
    if kode is not None and judul is not None and (uraian is None or (isinstance(uraian, float) and pd.isna(uraian))) and (item_kode is None or (isinstance(item_kode, float) and pd.isna(item_kode))):
        # potential block header row
        next_row = df.iloc[idx + 1].tolist() if idx + 1 < len(df) else []
        print('BLOCK_CANDIDATE', idx, repr(kode), repr(judul), len(str(kode)), len(str(judul)), 'next5', next_row[5] if len(next_row)>5 else None, 'next6', next_row[6] if len(next_row)>6 else None)
    if row[5] is not None and not (isinstance(row[5], float) and pd.isna(row[5])) and len(str(row[5])) > 10:
        print('LONG_GROUP', idx, repr(row[5]), 'row6', repr(row[6]), 'row7', repr(row[7]))
