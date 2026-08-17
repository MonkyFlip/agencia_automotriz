# Agencia Automotriz — Sistema de Gestión + ML

## Levantar el sistema
```bash
docker compose up --build
```

## Poblar datos de prueba
```bash
docker compose exec api python seed.py
```

## URLs
- Web:  http://localhost:5173
- API:  http://localhost:8000/docs
- BD:   localhost:5432 | usuario: admin | pass: admin123

## Apagar
```bash
docker compose down        # conserva datos
docker compose down -v     # borra todo
```
