from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db.database import get_db
from models.models import Cliente, Vehiculo, Vendedor, Cotizacion, Venta, Financiamiento, Pago, Servicio
from schemas.schemas import (
    ClienteCreate, ClienteOut, VehiculoCreate, VehiculoOut,
    VendedorCreate, VendedorOut, CotizacionCreate, CotizacionOut,
    VentaCreate, VentaOut, FinanciamientoCreate, FinanciamientoOut,
    PagoCreate, PagoOut, ServicioCreate, ServicioOut
)
from typing import List

def crud_router(prefix, tag, Model, CSchema, OSchema):
    r = APIRouter(prefix=f"/{prefix}", tags=[tag])

    @r.get("/", response_model=List[OSchema])
    def listar(db: Session = Depends(get_db)):
        return db.query(Model).all()

    @r.get("/{id}", response_model=OSchema)
    def obtener(id: int, db: Session = Depends(get_db)):
        obj = db.query(Model).filter(Model.id == id).first()
        if not obj: raise HTTPException(404, "No encontrado")
        return obj

    @r.post("/", response_model=OSchema)
    def crear(data: CSchema, db: Session = Depends(get_db)):
        obj = Model(**data.model_dump())
        db.add(obj); db.commit(); db.refresh(obj); return obj

    @r.put("/{id}", response_model=OSchema)
    def actualizar(id: int, data: CSchema, db: Session = Depends(get_db)):
        obj = db.query(Model).filter(Model.id == id).first()
        if not obj: raise HTTPException(404, "No encontrado")
        for k, v in data.model_dump().items(): setattr(obj, k, v)
        db.commit(); db.refresh(obj); return obj

    @r.delete("/{id}")
    def eliminar(id: int, db: Session = Depends(get_db)):
        obj = db.query(Model).filter(Model.id == id).first()
        if not obj: raise HTTPException(404, "No encontrado")
        db.delete(obj); db.commit(); return {"ok": True}

    return r

clientes_r     = crud_router("clientes",       "Clientes",       Cliente,        ClienteCreate,       ClienteOut)
vehiculos_r    = crud_router("vehiculos",      "Vehículos",      Vehiculo,       VehiculoCreate,      VehiculoOut)
vendedores_r   = crud_router("vendedores",     "Vendedores",     Vendedor,       VendedorCreate,      VendedorOut)
cotizaciones_r = crud_router("cotizaciones",   "Cotizaciones",   Cotizacion,     CotizacionCreate,    CotizacionOut)
ventas_r       = crud_router("ventas",         "Ventas",         Venta,          VentaCreate,         VentaOut)
financ_r       = crud_router("financiamientos","Financiamiento", Financiamiento, FinanciamientoCreate,FinanciamientoOut)
pagos_r        = crud_router("pagos",          "Pagos",          Pago,           PagoCreate,          PagoOut)
servicios_r    = crud_router("servicios",      "Servicios",      Servicio,       ServicioCreate,      ServicioOut)
