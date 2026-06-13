import pandas as pd
from pathlib import Path

p = Path(r'c:\Users\USER\Documents\Website RAB\rap-application\RAB Otomatis V2-2025.xlsb')
df = pd.read_excel(p, sheet_name='AHSP', engine='pyxlsb', header=None)


def clean(value):
    if value is None or pd.isna(value):
        return ''
    if isinstance(value, str):
        return value.strip()
    return str(value).strip()

blocks = []
block = None
for idx in range(len(df)):
    row = list(df.iloc[idx].tolist()) + [None] * 20
    kode = clean(row[4])
    judul = clean(row[5])
    uraian = clean(row[6])
    item_kode = clean(row[7])

    if kode and judul and not uraian and not item_kode:
        next_row = df.iloc[idx + 1].tolist() if idx + 1 < len(df) else []
        next_row_five = clean(next_row[5]) if len(next_row) > 5 else ''
        next_row_six = clean(next_row[6]) if len(next_row) > 6 else ''
        if next_row_five == 'No' and next_row_six == 'Uraian':
            block = kode
            blocks.append(kode)
            continue
        continue
    if block is None:
        continue
    grup = clean(row[5])
    if not grup and not clean(row[6]) and not clean(row[7]):
        continue
    if len(grup) > 10:
        print('PROBLEM_ROW', idx, 'grup_len', len(grup), 'grup', repr(grup), 'row5', repr(row[5]), 'row6', repr(row[6]), 'row7', repr(row[7]))
        break
print('blocks', len(blocks))
