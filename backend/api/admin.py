from django.contrib import admin
from .models import AnggaranProyek, HargaBahan, HargaUpah, AHSP, HSP, HSPSection, HSPItem, AHSPBlock, AHSPLine

admin.site.site_header = "RAP AdminLTE"
admin.site.site_title = "RAP Admin"
admin.site.index_title = "Panel Kontrol RAP"

@admin.register(AnggaranProyek)
class AnggaranProyekAdmin(admin.ModelAdmin):
    list_display = ('nama_proyek', 'kategori', 'volume', 'satuan', 'harga_satuan', 'total_harga', 'created_at')
    list_filter = ('nama_proyek', 'kategori')
    readonly_fields = ('total_harga',)


@admin.register(HargaBahan)
class HargaBahanAdmin(admin.ModelAdmin):
    list_display = ('nomor', 'nama_bahan', 'satuan', 'harga_satuan', 'keterangan', 'created_at')
    search_fields = ('nama_bahan', 'nomor')


@admin.register(HargaUpah)
class HargaUpahAdmin(admin.ModelAdmin):
    list_display = ('nomor', 'tenaga_kerja', 'kode', 'satuan', 'harga_satuan', 'harga_lain', 'created_at')
    search_fields = ('tenaga_kerja', 'kode')


@admin.register(AHSP)
class AHSPAdmin(admin.ModelAdmin):
    list_display = ('kode', 'sub_no', 'uraian', 'item_kode', 'satuan', 'koefisien', 'harga_satuan', 'jumlah_harga', 'created_at')
    search_fields = ('kode', 'uraian', 'item_kode')


@admin.register(HSP)
class HSPAdmin(admin.ModelAdmin):
    list_display = ('nomor', 'kode', 'jenis_pekerjaan', 'satuan', 'harga', 'created_at')
    search_fields = ('kode', 'jenis_pekerjaan')


@admin.register(HSPSection)
class HSPSectionAdmin(admin.ModelAdmin):
    list_display = ('kode', 'nama', 'created_at')
    search_fields = ('kode', 'nama')


@admin.register(HSPItem)
class HSPItemAdmin(admin.ModelAdmin):
    list_display = ('nomor', 'kode', 'jenis_pekerjaan', 'satuan', 'harga', 'section', 'ahsp_block', 'created_at')
    search_fields = ('kode', 'jenis_pekerjaan')
    list_filter = ('section',)


@admin.register(AHSPBlock)
class AHSPBlockAdmin(admin.ModelAdmin):
    list_display = ('kode', 'uraian', 'satuan', 'total_tenaga', 'total_bahan', 'total_peralatan', 'total_d', 'overhead_amount', 'harga_satuan_pekerjaan', 'created_at')
    search_fields = ('kode', 'uraian')


@admin.register(AHSPLine)
class AHSPLineAdmin(admin.ModelAdmin):
    list_display = ('block', 'grup', 'uraian', 'item_kode', 'satuan', 'koefisien', 'harga_satuan', 'jumlah_harga', 'is_summary', 'created_at')
    search_fields = ('block__kode', 'uraian', 'item_kode')
    list_filter = ('grup', 'is_summary')
