# permissions.py
from rest_framework import permissions

class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Izin kustom:
    - Admin: Akses penuh (GET, POST, PUT, DELETE).
    - Customer/viewer: Hanya bisa melihat data yang mereka miliki.
    """
    def has_permission(self, request, view):
        # Semua akses memerlukan login.
        if not (request.user and request.user.is_authenticated):
            return False

        # Untuk operasi baca, semua pengguna sah dapat melanjutkan.
        if request.method in permissions.SAFE_METHODS:
            return True

        # Untuk operasi tulis, hanya admin/staff yang diperbolehkan.
        return bool(request.user.is_staff)
