from django.contrib.auth.models import User
from django.db import models
from decimal import Decimal

class AnggaranProyek(models.Model):
    nama_proyek = models.CharField(max_length=255)
    kategori = models.CharField(max_length=100)
    volume = models.DecimalField(max_digits=12, decimal_places=2)
    satuan = models.CharField(max_length=50)
    harga_satuan = models.DecimalField(max_digits=15, decimal_places=2)
    total_harga = models.DecimalField(max_digits=20, decimal_places=2, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Kalkulasi otomatis sebelum disimpan ke database
        self.total_harga = Decimal(str(self.volume or 0)) * Decimal(str(self.harga_satuan or 0))
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.nama_proyek} - {self.kategori}"


class Customer(models.Model):
    npwp = models.CharField(max_length=50, db_index=True)
    customer_name = models.CharField(max_length=255)
    customer_address = models.TextField()
    pic_project_name = models.CharField(max_length=255)
    pic_project_email = models.EmailField()
    pic_invoice_name = models.CharField(max_length=255)
    pic_invoice_email = models.EmailField()
    pic_project_user = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='project_customers',
    )
    pic_invoice_user = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='invoice_customers',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.customer_name} ({self.npwp})"


PROJECT_STATUS_CHOICES = [
    ('Penawaran', 'Penawaran'),
    ('Sedang Berjalan', 'Sedang Berjalan'),
    ('Selesai', 'Selesai'),
    ('Draft', 'Draft'),
]

class Proyek(models.Model):
    nama_proyek = models.CharField(max_length=255)
    lokasi_proyek = models.CharField(max_length=255)
    customer = models.ForeignKey(
        Customer,
        on_delete=models.CASCADE,
        related_name='proyek',
    )
    nilai_proyek = models.DecimalField(max_digits=20, decimal_places=2)
    status_proyek = models.CharField(
        max_length=20,
        choices=PROJECT_STATUS_CHOICES,
        default='Draft',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.nama_proyek} - {self.customer.customer_name}"


class HargaBahan(models.Model):
    nomor = models.CharField(max_length=50, blank=True, null=True)
    nama_bahan = models.CharField(max_length=255)
    satuan = models.CharField(max_length=50, blank=True, null=True)
    harga_satuan = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    keterangan = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nomor or '-'}: {self.nama_bahan}"


class HargaUpah(models.Model):
    nomor = models.CharField(max_length=50, blank=True, null=True)
    tenaga_kerja = models.CharField(max_length=255)
    kode = models.CharField(max_length=50, blank=True, null=True)
    satuan = models.CharField(max_length=50, blank=True, null=True)
    harga_satuan = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    harga_lain = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    keterangan = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.nomor or '-'}: {self.tenaga_kerja}"


class AHSP(models.Model):
    kode = models.CharField(max_length=100, blank=True, null=True)
    sub_no = models.CharField(max_length=255, blank=True, null=True)
    uraian = models.TextField(blank=True)
    item_kode = models.CharField(max_length=100, blank=True, null=True)
    satuan = models.CharField(max_length=50, blank=True, null=True)
    koefisien = models.DecimalField(max_digits=18, decimal_places=4, null=True, blank=True)
    harga_satuan = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    jumlah_harga = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.kode or '-'} {self.uraian}"


class HSP(models.Model):
    nomor = models.CharField(max_length=50, blank=True, null=True)
    kode = models.CharField(max_length=100, blank=True, null=True)
    jenis_pekerjaan = models.TextField(blank=True)
    satuan = models.CharField(max_length=50, blank=True, null=True)
    harga = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.kode or self.nomor or '-'}: {self.jenis_pekerjaan}"


class HSPSection(models.Model):
    kode = models.CharField(max_length=100)
    nama = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.kode}: {self.nama}"


class AHSPBlock(models.Model):
    kode = models.CharField(max_length=100)
    uraian = models.TextField(blank=True)
    satuan = models.CharField(max_length=50, blank=True, null=True)
    total_tenaga = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    total_bahan = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    total_peralatan = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    total_d = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    overhead_percent = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    overhead_amount = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    harga_satuan_pekerjaan = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.kode}: {self.uraian}"


class AHSPLine(models.Model):
    block = models.ForeignKey(AHSPBlock, on_delete=models.CASCADE, related_name='lines')
    grup = models.CharField(max_length=10, blank=True, null=True)
    uraian = models.TextField(blank=True)
    item_kode = models.CharField(max_length=100, blank=True, null=True)
    satuan = models.CharField(max_length=50, blank=True, null=True)
    koefisien = models.DecimalField(max_digits=18, decimal_places=4, null=True, blank=True)
    harga_satuan = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    jumlah_harga = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    is_summary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.block.kode} [{self.grup or '-'}] {self.uraian or self.item_kode or '-'}"


class HSPItem(models.Model):
    section = models.ForeignKey(HSPSection, null=True, blank=True, on_delete=models.SET_NULL, related_name='items')
    nomor = models.CharField(max_length=50, blank=True, null=True)
    kode = models.CharField(max_length=100)
    jenis_pekerjaan = models.TextField(blank=True)
    satuan = models.CharField(max_length=50, blank=True, null=True)
    harga = models.DecimalField(max_digits=18, decimal_places=2, null=True, blank=True)
    ahsp_block = models.ForeignKey(AHSPBlock, null=True, blank=True, on_delete=models.SET_NULL, related_name='hsp_items')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.kode}: {self.jenis_pekerjaan}"
