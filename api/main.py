from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from db.database import engine
from models.models import Base
from routers.crud import (clientes_r, vehiculos_r, vendedores_r,
                          cotizaciones_r, ventas_r, financ_r, pagos_r, servicios_r)
from ml.analytics import router as analytics_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Agencia Automotriz API", version="1.0.0",
              description="Sistema de gestión + extracción de conocimiento")

app.add_middleware(CORSMiddleware, allow_origins=["*"],
                   allow_methods=["*"], allow_headers=["*"])

for r in [clientes_r, vehiculos_r, vendedores_r, cotizaciones_r,
          ventas_r, financ_r, pagos_r, servicios_r, analytics_router]:
    app.include_router(r)

@app.get("/")
def root():
    return {"status": "ok", "docs": "/docs"}
