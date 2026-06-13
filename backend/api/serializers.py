from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    AnggaranProyek,
    Customer,
    Proyek,
    HargaBahan,
    HargaUpah,
    AHSP,
    AHSPBlock,
    AHSPLine,
    HSPSection,
    HSPItem,
)


def build_customer_password(email, role_key):
    if not email:
        return None
    clean_email = email.strip().lower()
    local_part = clean_email.split('@')[0].replace('.', '_')
    return f"{role_key}-{local_part}-123"


def create_or_update_customer_user(email, role_key):
    if not email:
        return None, None
    username = email.strip().lower()
    password = build_customer_password(username, role_key)
    user, _ = User.objects.get_or_create(username=username, defaults={'email': username})
    user.email = username
    user.set_password(password)
    user.save()
    return user, password

class AnggaranProyekSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnggaranProyek
        fields = '__all__'
        read_only_fields = ('total_harga',) # Total harga tidak boleh diinput manual


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'
        read_only_fields = ('pic_project_user', 'pic_invoice_user', 'created_at')

    def validate_npwp(self, value):
        return value.strip()


class CustomerSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = (
            'id',
            'npwp',
            'customer_name',
            'customer_address',
            'pic_project_name',
            'pic_project_email',
            'pic_invoice_name',
            'pic_invoice_email',
        )


class ProjectSerializer(serializers.ModelSerializer):
    customer = CustomerSummarySerializer(read_only=True)
    npwp = serializers.CharField(write_only=True)
    customer_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    customer_address = serializers.CharField(write_only=True, required=False, allow_blank=True)
    pic_project_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    pic_project_email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    pic_invoice_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    pic_invoice_email = serializers.EmailField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = Proyek
        fields = (
            'id',
            'nama_proyek',
            'lokasi_proyek',
            'nilai_proyek',
            'status_proyek',
            'customer',
            'npwp',
            'customer_name',
            'customer_address',
            'pic_project_name',
            'pic_project_email',
            'pic_invoice_name',
            'pic_invoice_email',
            'created_at',
            'updated_at',
        )
        read_only_fields = ('customer', 'created_at', 'updated_at')

    def validate(self, data):
        npwp = data.get('npwp', '').strip()
        if not npwp:
            raise serializers.ValidationError({'npwp': 'NPWP wajib diisi.'})

        existing = Customer.objects.filter(npwp=npwp).first()
        if existing:
            data['customer'] = existing
            return data

        required_fields = [
            'customer_name',
            'customer_address',
            'pic_project_name',
            'pic_project_email',
            'pic_invoice_name',
            'pic_invoice_email',
        ]
        missing = [field for field in required_fields if not data.get(field)]
        if missing:
            raise serializers.ValidationError(
                {
                    'detail': (
                        'NPWP tidak ditemukan. Isi semua data customer baru: '
                        + ', '.join(missing)
                    )
                }
            )
        return data

    def create(self, validated_data):
        customer = validated_data.pop('customer', None)
        if not customer:
            customer_data = {
                'npwp': validated_data.pop('npwp'),
                'customer_name': validated_data.pop('customer_name'),
                'customer_address': validated_data.pop('customer_address'),
                'pic_project_name': validated_data.pop('pic_project_name'),
                'pic_project_email': validated_data.pop('pic_project_email'),
                'pic_invoice_name': validated_data.pop('pic_invoice_name'),
                'pic_invoice_email': validated_data.pop('pic_invoice_email'),
            }
            customer = Customer.objects.create(**customer_data)
            project_user, project_password = create_or_update_customer_user(
                customer.pic_project_email,
                'project',
            )
            invoice_user, invoice_password = create_or_update_customer_user(
                customer.pic_invoice_email,
                'invoice',
            )
            customer.pic_project_user = project_user
            customer.pic_invoice_user = invoice_user
            customer.save()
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
        else:
            validated_data.pop('npwp', None)
            validated_data.pop('customer_name', None)
            validated_data.pop('customer_address', None)
            validated_data.pop('pic_project_name', None)
            validated_data.pop('pic_project_email', None)
            validated_data.pop('pic_invoice_name', None)
            validated_data.pop('pic_invoice_email', None)

        validated_data.pop('npwp', None)
        validated_data.pop('customer_name', None)
        validated_data.pop('customer_address', None)
        validated_data.pop('pic_project_name', None)
        validated_data.pop('pic_project_email', None)
        validated_data.pop('pic_invoice_name', None)
        validated_data.pop('pic_invoice_email', None)

        project = Proyek.objects.create(customer=customer, **validated_data)
        return project

    def update(self, instance, validated_data):
        npwp = validated_data.pop('npwp', None)
        customer = validated_data.pop('customer', None)

        if npwp:
            existing_customer = Customer.objects.filter(npwp=npwp.strip()).first()
            if existing_customer:
                instance.customer = existing_customer
            else:
                required_fields = {
                    'customer_name': validated_data.pop('customer_name', ''),
                    'customer_address': validated_data.pop('customer_address', ''),
                    'pic_project_name': validated_data.pop('pic_project_name', ''),
                    'pic_project_email': validated_data.pop('pic_project_email', ''),
                    'pic_invoice_name': validated_data.pop('pic_invoice_name', ''),
                    'pic_invoice_email': validated_data.pop('pic_invoice_email', ''),
                }
                if not all(required_fields.values()):
                    raise serializers.ValidationError(
                        'Untuk NPWP baru saat edit, isi semua data customer yang diminta.'
                    )
                customer = Customer.objects.create(npwp=npwp.strip(), **required_fields)
                project_user, project_password = create_or_update_customer_user(
                    customer.pic_project_email,
                    'project',
                )
                invoice_user, invoice_password = create_or_update_customer_user(
                    customer.pic_invoice_email,
                    'invoice',
                )
                customer.pic_project_user = project_user
                customer.pic_invoice_user = invoice_user
                customer.save()
                instance.customer = customer

        for field in [
            'customer_name',
            'customer_address',
            'pic_project_name',
            'pic_project_email',
            'pic_invoice_name',
            'pic_invoice_email',
        ]:
            validated_data.pop(field, None)

        return super().update(instance, validated_data)


class HargaBahanSerializer(serializers.ModelSerializer):
    class Meta:
        model = HargaBahan
        fields = '__all__'


class HargaUpahSerializer(serializers.ModelSerializer):
    class Meta:
        model = HargaUpah
        fields = '__all__'


class AHSPLineSerializer(serializers.ModelSerializer):
    class Meta:
        model = AHSPLine
        fields = '__all__'


class AHSPBlockSerializer(serializers.ModelSerializer):
    lines = AHSPLineSerializer(many=True, read_only=True)

    class Meta:
        model = AHSPBlock
        fields = '__all__'


class HSPItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = HSPItem
        fields = '__all__'


class HSPSectionSerializer(serializers.ModelSerializer):
    items = HSPItemSerializer(many=True, read_only=True)

    class Meta:
        model = HSPSection
        fields = '__all__'
