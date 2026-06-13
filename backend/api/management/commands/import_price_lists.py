import os
from decimal import Decimal, InvalidOperation
from pathlib import Path

import pandas as pd
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from api.models import AHSP, AHSPBlock, AHSPLine, HSP, HSPItem, HSPSection, HargaBahan, HargaUpah

DEFAULT_WORKBOOK = Path(settings.BASE_DIR).parent / 'RAB Otomatis V2-2025.xlsb'


def _clean_string(value):
    if value is None or pd.isna(value):
        return ''
    if isinstance(value, str):
        return value.strip()
    return str(value).strip()


def _parse_decimal(value):
    if pd.isna(value) or value is None:
        return None
    if isinstance(value, str) and not value.strip():
        return None
    try:
        value = str(value).strip().replace(',', '.')
        if value.lower() == 'nan':
            return None
        return Decimal(value)
    except (InvalidOperation, ValueError, TypeError, AttributeError):
        return None


class Command(BaseCommand):
    help = 'Import price list data from the RAB Otomatis XLSB workbook into the database.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--path',
            type=str,
            default=str(DEFAULT_WORKBOOK),
            help='Absolute path to the XLSB workbook.',
        )
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Delete existing imported price list rows before import.',
        )

    def handle(self, *args, **options):
        workbook_path = Path(options['path'])
        if not workbook_path.exists():
            raise CommandError(f'Workbook not found: {workbook_path}')

        if options['clear']:
            HargaBahan.objects.all().delete()
            HargaUpah.objects.all().delete()
            AHSP.objects.all().delete()
            HSP.objects.all().delete()
            HSPSection.objects.all().delete()
            HSPItem.objects.all().delete()
            AHSPBlock.objects.all().delete()
            AHSPLine.objects.all().delete()
            self.stdout.write(self.style.WARNING('Cleared existing price list tables and structured AHSP/HSP tables.'))

        self.stdout.write(f'Importing workbook: {workbook_path}')
        self._import_bahan(workbook_path)
        self._import_upah(workbook_path)
        self._import_ahsp(workbook_path)
        self._import_hsp(workbook_path)
        self._import_ahsp_structure(workbook_path)
        self._import_hsp_structure(workbook_path)
        self.stdout.write(self.style.SUCCESS('Price list import complete.'))

    def _read_sheet(self, workbook_path, sheet_name):
        try:
            return pd.read_excel(workbook_path, sheet_name=sheet_name, engine='pyxlsb', header=None)
        except Exception as exc:
            raise CommandError(f'Failed to read sheet {sheet_name}: {exc}')

    def _import_bahan(self, workbook_path):
        df = self._read_sheet(workbook_path, 'BAHAN')
        count = 0
        for idx in range(5, len(df)):
            row = list(df.iloc[idx].tolist()) + [None] * 20
            nama_bahan = _clean_string(row[5])
            if not nama_bahan:
                continue
            harga_satuan = _parse_decimal(row[10])
            item = HargaBahan(
                nomor=_clean_string(row[4]),
                nama_bahan=nama_bahan,
                satuan=_clean_string(row[9]),
                harga_satuan=harga_satuan,
                keterangan=_clean_string(row[11]),
            )
            item.save()
            count += 1
        self.stdout.write(self.style.SUCCESS(f'Imported {count} HargaBahan rows.'))

    def _import_upah(self, workbook_path):
        df = self._read_sheet(workbook_path, 'UPAH')
        count = 0
        for idx in range(5, len(df)):
            row = list(df.iloc[idx].tolist()) + [None] * 25
            tenaga_kerja = _clean_string(row[6])
            if not tenaga_kerja:
                continue
            harga_satuan = _parse_decimal(row[12])
            harga_lain = _parse_decimal(row[13])
            item = HargaUpah(
                nomor=_clean_string(row[4]),
                tenaga_kerja=tenaga_kerja,
                kode=_clean_string(row[10]),
                satuan=_clean_string(row[11]),
                harga_satuan=harga_satuan,
                harga_lain=harga_lain,
                keterangan=_clean_string(row[14]),
            )
            item.save()
            count += 1
        self.stdout.write(self.style.SUCCESS(f'Imported {count} HargaUpah rows.'))

    def _import_ahsp(self, workbook_path):
        df = self._read_sheet(workbook_path, 'AHSP')
        count = 0
        for idx in range(10, len(df)):
            row = list(df.iloc[idx].tolist()) + [None] * 20
            uraian = _clean_string(row[6])
            item_kode = _clean_string(row[7])
            if not uraian or not item_kode:
                continue
            item = AHSP(
                kode=_clean_string(row[4]),
                sub_no=_clean_string(row[5]),
                uraian=uraian,
                item_kode=item_kode,
                satuan=_clean_string(row[8]),
                koefisien=_parse_decimal(row[9]),
                harga_satuan=_parse_decimal(row[10]),
                jumlah_harga=_parse_decimal(row[11]),
            )
            item.save()
            count += 1
        self.stdout.write(self.style.SUCCESS(f'Imported {count} AHSP rows.'))

    def _import_hsp(self, workbook_path):
        df = self._read_sheet(workbook_path, 'HSP')
        count = 0
        for idx in range(6, len(df)):
            row = list(df.iloc[idx].tolist()) + [None] * 15
            jenis_pekerjaan = _clean_string(row[7])
            if not jenis_pekerjaan:
                continue
            item = HSP(
                nomor=_clean_string(row[4]),
                kode=_clean_string(row[6]),
                jenis_pekerjaan=jenis_pekerjaan,
                satuan=_clean_string(row[8]),
                harga=_parse_decimal(row[9]),
            )
            item.save()
            count += 1
        self.stdout.write(self.style.SUCCESS(f'Imported {count} HSP rows.'))

    def _import_ahsp_structure(self, workbook_path):
        df = self._read_sheet(workbook_path, 'AHSP')
        block = None
        blocks_by_code = {}
        block_count = 0
        line_count = 0

        for idx in range(len(df)):
            row = list(df.iloc[idx].tolist()) + [None] * 20
            kode = _clean_string(row[4])
            judul = _clean_string(row[5])
            uraian = _clean_string(row[6])
            item_kode = _clean_string(row[7])

            if kode and judul and not uraian and not item_kode:
                next_row = df.iloc[idx + 1].tolist() if idx + 1 < len(df) else []
                next_row_five = _clean_string(next_row[5]) if len(next_row) > 5 else ''
                next_row_six = _clean_string(next_row[6]) if len(next_row) > 6 else ''
                if next_row_five == 'No' and next_row_six == 'Uraian':
                    block = AHSPBlock.objects.create(kode=kode, uraian=judul)
                    blocks_by_code[kode] = block
                    block_count += 1
                    continue
                continue

            if block is None:
                continue

            grup = _clean_string(row[5])
            if not item_kode and not uraian and grup not in {'A', 'B', 'C', 'D', 'E', 'F'}:
                continue

            line = AHSPLine(
                block=block,
                grup=grup or None,
                uraian=uraian,
                item_kode=item_kode,
                satuan=_clean_string(row[8]),
                koefisien=_parse_decimal(row[9]),
                harga_satuan=_parse_decimal(row[10]),
                jumlah_harga=_parse_decimal(row[11]),
                is_summary=bool(grup in {'A', 'B', 'C', 'D', 'E', 'F'}),
            )
            line.save()
            line_count += 1

            if grup == 'A' and uraian and 'JUMLAH' in uraian.upper():
                block.total_tenaga = line.jumlah_harga
            elif grup == 'B' and uraian and 'JUMLAH' in uraian.upper():
                block.total_bahan = line.jumlah_harga
            elif grup == 'C' and uraian and 'JUMLAH' in uraian.upper():
                block.total_peralatan = line.jumlah_harga
            elif grup == 'D':
                block.total_d = line.jumlah_harga
            elif grup == 'E':
                block.overhead_percent = line.koefisien
                block.overhead_amount = line.jumlah_harga
            elif grup == 'F':
                block.harga_satuan_pekerjaan = line.jumlah_harga

            block.save(update_fields=[
                'total_tenaga',
                'total_bahan',
                'total_peralatan',
                'total_d',
                'overhead_percent',
                'overhead_amount',
                'harga_satuan_pekerjaan',
            ])

        self.stdout.write(self.style.SUCCESS(f'Imported {block_count} AHSP blocks and {line_count} AHSP lines.'))

    def _import_hsp_structure(self, workbook_path):
        df = self._read_sheet(workbook_path, 'HSP')
        section = None
        section_count = 0
        item_count = 0

        for idx in range(len(df)):
            row = list(df.iloc[idx].tolist()) + [None] * 20
            section_code = _clean_string(row[5])
            section_nama = _clean_string(row[6])
            nomor = _clean_string(row[4])
            kode = _clean_string(row[6]) if not section_code else None
            jenis_pekerjaan = _clean_string(row[7])

            if section_code and section_nama and not nomor:
                section = HSPSection.objects.create(kode=section_code, nama=section_nama)
                section_count += 1
                continue

            if not nomor or not kode or not jenis_pekerjaan:
                continue

            item = HSPItem(
                section=section,
                nomor=nomor,
                kode=kode,
                jenis_pekerjaan=jenis_pekerjaan,
                satuan=_clean_string(row[8]),
                harga=_parse_decimal(row[9]),
            )
            item.save()
            item_count += 1

        blocks = {block.kode: block for block in AHSPBlock.objects.all()}
        for item in HSPItem.objects.filter(ahsp_block__isnull=True):
            if item.kode in blocks:
                item.ahsp_block = blocks[item.kode]
                item.save(update_fields=['ahsp_block'])

        self.stdout.write(self.style.SUCCESS(f'Imported {section_count} HSP sections and {item_count} HSP items.'))
