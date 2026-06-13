# Backend Run Instructions

This backend app is a Django project with an ASGI entrypoint configured for Uvicorn.

## Run with Uvicorn

From the `backend` folder:

```bash
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

## Run with Django

If you prefer Django's development server:

```bash
python manage.py runserver 0.0.0.0:8001
```

## Procfile

The project includes a `Procfile` for deployment platforms such as Heroku:

```text
web: uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000} --reload
```

## Notes

- Make sure your virtual environment is activated.
- If `uvicorn` is not installed, install it with:

```bash
pip install uvicorn
```
