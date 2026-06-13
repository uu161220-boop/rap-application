import os
import secrets
from django.core.management.base import BaseCommand


ENV_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), '..', '.env')


def _env_path():
    # place .env in backend/ directory
    base = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    return os.path.join(base, '.env')


def _read_env(path):
    if not os.path.exists(path):
        return {}
    data = {}
    with open(path, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            k, v = line.split('=', 1)
            data[k.strip()] = v.strip()
    return data


def _write_env(path, data):
    lines = []
    for k, v in data.items():
        lines.append(f"{k}={v}")
    with open(path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines) + '\n')


class Command(BaseCommand):
    help = 'Generate a new DJANGO_SECRET_KEY and store it in backend/.env (rotate secret)'

    def handle(self, *args, **options):
        path = _env_path()
        data = _read_env(path)
        new_key = secrets.token_urlsafe(50)
        data['DJANGO_SECRET_KEY'] = new_key
        _write_env(path, data)
        self.stdout.write(self.style.SUCCESS(f'Rotated DJANGO_SECRET_KEY and wrote to {path}'))