from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AnggaranViewSet,
    CustomerViewSet,
    ProjectViewSet,
    HargaBahanViewSet,
    HargaUpahViewSet,
    AHSPBlockViewSet,
    HSPSectionViewSet,
    LoginAPIView,
)

router = DefaultRouter()
router.register(r'anggaran', AnggaranViewSet)
router.register(r'customers', CustomerViewSet)
router.register(r'projects', ProjectViewSet)
router.register(r'harga-bahan', HargaBahanViewSet)
router.register(r'harga-upah', HargaUpahViewSet)
router.register(r'ahsp-blocks', AHSPBlockViewSet)
router.register(r'hsp-sections', HSPSectionViewSet)

urlpatterns = [
    path('auth/login/', LoginAPIView.as_view()),
    path('', include(router.urls)),
]
