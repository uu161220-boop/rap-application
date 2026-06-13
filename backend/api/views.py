from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.contrib.admin.views.decorators import staff_member_required
from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Sum, Avg, Max, Q
from django.db import transaction
from .models import (
    AnggaranProyek,
    Customer,
    Proyek,
    HargaBahan,
    HargaUpah,
    AHSPBlock,
    HSPSection,
)
from .permissions import IsAdminOrReadOnly
from .serializers import (
    AnggaranProyekSerializer,
    CustomerSerializer,
    ProjectSerializer,
    HargaBahanSerializer,
    HargaUpahSerializer,
    AHSPBlockSerializer,
    HSPSectionSerializer,
)

class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {'detail': 'Username dan password wajib diisi.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=username, password=password)
        if user is None:
            return Response(
                {'detail': 'Username atau password salah.'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        token, _ = Token.objects.get_or_create(user=user)
        if user.is_staff:
            role = 'admin'
        elif Customer.objects.filter(Q(pic_project_user=user) | Q(pic_invoice_user=user)).exists():
            role = 'customer'
        else:
            role = 'viewer'

        customer_ids = list(
            Customer.objects.filter(Q(pic_project_user=user) | Q(pic_invoice_user=user)).values_list('id', flat=True)
        )

        return Response(
            {
                'username': user.username,
                'role': role,
                'customer_ids': customer_ids,
                'token': token.key,
            },
            status=status.HTTP_200_OK,
        )

class AnggaranViewSet(viewsets.ModelViewSet):
    queryset = AnggaranProyek.objects.all().order_by('-created_at')
    serializer_class = AnggaranProyekSerializer
    permission_classes = [IsAdminOrReadOnly]

    # Endpoint Callback khusus
    @action(detail=False, methods=['post'], url_path='callback')
    def handle_callback(self, request):
        # Simulasi logika callback dari sistem eksternal
        data = request.data
        return Response({
            "status": "callback_received",
            "message": "Data berhasil diproses melalui callback",
            "payload": data
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['post'], url_path='bulk-create')
    def bulk_create(self, request):
        # Handle case where data might be wrapped in a key like 'items' or 'data'
        data = request.data.get('items', request.data) if isinstance(request.data, dict) else request.data
        
        if not isinstance(data, list):
            return Response(
                {"detail": "Format data tidak valid. Pastikan input berupa list/array."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        with transaction.atomic():
            serializer = self.get_serializer(data=data, many=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
        return Response({"message": "Bulk create successful"}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='analyze')
    def analyze_budget(self, request):
        """
        Analyzes budget data using local heuristics and Gemini (via Vertex AI) 
        without requiring a manual API Key.
        """
        queryset = self.get_queryset()
        if not queryset.exists():
            return Response({"message": "No data available for analysis."}, status=status.HTTP_200_OK)

        # 1. Perform Local Statistical Analysis (Reliable & Free)
        stats = queryset.aggregate(
            total_budget=Sum('total_harga'),
            avg_item_cost=Avg('total_harga'),
            max_item_cost=Max('total_harga')
        )
        
        # Identify outliers (items 2x above average)
        outliers = queryset.filter(total_harga__gt=stats['avg_item_cost'] * 2)
        outlier_names = [item.nama_proyek for item in outliers]

        local_insights = {
            "total_value": stats['total_budget'],
            "average_unit_cost": stats['avg_item_cost'],
            "potential_high_risk_items": outlier_names
        }

        # 2. Attempt Gemini Analysis via Vertex AI (Keyless)
        # Requires: pip install google-cloud-aiplatform
        try:
            import vertexai
            from vertexai.generative_models import GenerativeModel
            
            # Initialize using environment credentials (ADC)
            vertexai.init(project=None, location="us-central1") 
            model = GenerativeModel("gemini-1.5-flash")
            
            prompt = (
                f"Analyze this construction budget summary: Total {stats['total_budget']}. "
                f"Outliers detected in: {outlier_names}. "
                "Provide a brief professional recommendation for cost saving."
            )
            
            response = model.generate_content(prompt)
            ai_suggestion = response.text
        except Exception as e:
            # Fallback if Vertex AI is not configured
            ai_suggestion = "AI Analysis is currently unavailable. Using local heuristic engine."

        return Response({
            "status": "success",
            "summary": local_insights,
            "ai_recommendation": ai_suggestion,
            "method": "Vertex AI (IAM Auth)"
        }, status=status.HTTP_200_OK)


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all().order_by('-created_at')
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Customer.objects.all().order_by('-created_at')
        if self.request.user.is_staff:
            return queryset
        return queryset.filter(
            Q(pic_project_user=self.request.user) | Q(pic_invoice_user=self.request.user)
        )

    def build_customer_password(self, email, role_key):
        clean_email = email.strip().lower()
        local = clean_email.split('@')[0].replace('.', '_')
        return f"{role_key}-{local}-123"

    def create_or_update_customer_user(self, email, role_key):
        if not email:
            return None, None

        username = email.strip().lower()
        password = self.build_customer_password(username, role_key)
        user, created = User.objects.get_or_create(
            username=username,
            defaults={'email': username},
        )
        user.email = username
        user.set_password(password)
        user.save()
        return user, password

    def perform_create(self, serializer):
        project_user, project_password = self.create_or_update_customer_user(
            serializer.validated_data.get('pic_project_email', ''),
            'project',
        )
        invoice_user, invoice_password = self.create_or_update_customer_user(
            serializer.validated_data.get('pic_invoice_email', ''),
            'invoice',
        )

        self._created_credentials = {
            'project': {
                'username': project_user.username if project_user else None,
                'password': project_password,
            },
            'invoice': {
                'username': invoice_user.username if invoice_user else None,
                'password': invoice_password,
            },
        }

        serializer.save(
            pic_project_user=project_user,
            pic_invoice_user=invoice_user,
        )

    def create(self, request, *args, **kwargs):
        npwp = request.data.get('npwp', '').strip()
        force = request.query_params.get('force') == 'true' or request.data.get('force') is True
        existing = Customer.objects.filter(npwp=npwp)

        if existing.exists() and not force:
            serializer = self.get_serializer(existing.first())
            return Response(
                {
                    'detail': 'NPWP sudah ada. Lanjutkan dengan data customer yang telah ada atau simpan sebagai data baru dengan force=true.',
                    'existing_customer': serializer.data,
                },
                status=status.HTTP_409_CONFLICT,
            )

        response = super().create(request, *args, **kwargs)
        if hasattr(self, '_created_credentials'):
            response.data['created_credentials'] = self._created_credentials
        return response

    @action(detail=False, methods=['get'], url_path='check-npwp')
    def check_npwp(self, request):
        npwp = request.query_params.get('npwp', '').strip()
        if not npwp:
            return Response({'detail': 'NPWP harus diisi.'}, status=status.HTTP_400_BAD_REQUEST)

        # Cari di seluruh tabel Customer, jangan pakai self.get_queryset() agar tidak terfilter PIC
        existing = Customer.objects.filter(npwp=npwp)
        if existing.exists():
            return Response({
                'exists': True,
                'existing_customer': CustomerSerializer(existing.first()).data
            }, status=status.HTTP_200_OK)
        return Response({'exists': False}, status=status.HTTP_200_OK)


class HargaBahanViewSet(viewsets.ModelViewSet):
    queryset = HargaBahan.objects.all().order_by('nomor')
    serializer_class = HargaBahanSerializer
    permission_classes = [IsAdminOrReadOnly]


class HargaUpahViewSet(viewsets.ModelViewSet):
    queryset = HargaUpah.objects.all().order_by('nomor')
    serializer_class = HargaUpahSerializer
    permission_classes = [IsAdminOrReadOnly]


class AHSPBlockViewSet(viewsets.ModelViewSet):
    queryset = AHSPBlock.objects.prefetch_related('lines').all().order_by('kode')
    serializer_class = AHSPBlockSerializer
    permission_classes = [IsAdminOrReadOnly]


class HSPSectionViewSet(viewsets.ModelViewSet):
    queryset = HSPSection.objects.prefetch_related('items').all().order_by('kode')
    serializer_class = HSPSectionSerializer
    permission_classes = [IsAdminOrReadOnly]


class ProjectViewSet(viewsets.ModelViewSet):
    queryset = Proyek.objects.exclude(status_proyek='Draft').order_by('-created_at')
    serializer_class = ProjectSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        # Jika ini adalah request detail (retrieve/patch), jangan terlalu ketat mengecualikan Draft
        # agar proses input anggaran setelah simpan proyek tidak 404
        queryset = Proyek.objects.all().order_by('-created_at')
        
        if self.request.user.is_staff:
            return queryset
        return queryset.filter(
            customer__in=Customer.objects.filter(
                Q(pic_project_user=self.request.user) | Q(pic_invoice_user=self.request.user)
            )
        ).distinct()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        data = serializer.data
        if hasattr(serializer, '_created_credentials'):
            data = dict(data)
            data['created_credentials'] = serializer._created_credentials
        return Response(data, status=status.HTTP_201_CREATED, headers=headers)

@staff_member_required
def admin_dashboard(request):
    queryset = AnggaranProyek.objects.all().order_by('-created_at')
    totals = queryset.aggregate(total_budget=Sum('total_harga'))
    context = {
        'budgets': queryset[:10],
        'total_budget': totals['total_budget'] or 0,
        'total_items': queryset.count(),
        'categories': queryset.values_list('kategori', flat=True).distinct().count(),
    }
    return render(request, 'adminlte_dashboard.html', context)
