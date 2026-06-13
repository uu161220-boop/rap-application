import os
from .base import *

# Production settings - must set `DJANGO_SECRET_KEY` and `DJANGO_ALLOWED_HOSTS` env vars
DEBUG = False

SECRET_KEY = os.environ['DJANGO_SECRET_KEY']

ALLOWED_HOSTS = [h for h in os.environ.get('DJANGO_ALLOWED_HOSTS', '').split(',') if h]
