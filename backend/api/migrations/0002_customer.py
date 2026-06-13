from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Customer',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('npwp', models.CharField(db_index=True, max_length=50)),
                ('customer_name', models.CharField(max_length=255)),
                ('customer_address', models.TextField()),
                ('pic_project_name', models.CharField(max_length=255)),
                ('pic_project_email', models.EmailField(max_length=254)),
                ('pic_invoice_name', models.CharField(max_length=255)),
                ('pic_invoice_email', models.EmailField(max_length=254)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
            ],
        ),
    ]
