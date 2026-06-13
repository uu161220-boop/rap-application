from django.test import TestCase
from .models import AnggaranProyek
from decimal import Decimal

class RAPMathTest(TestCase):
    def test_kalkulasi_otomatis(self):
        # Menguji apakah Volume x Harga Satuan benar
        item = AnggaranProyek.objects.create(
            nama_proyek="Proyek Test",
            kategori="Material",
            volume=5,
            satuan="m3",
            harga_satuan=200000
        )
        self.assertEqual(item.total_harga, Decimal('1000000.00'))
