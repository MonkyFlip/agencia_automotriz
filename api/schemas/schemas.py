from pydantic import BaseModel
from typing import Optional
from datetime import date

class ClienteBase(BaseModel):
    nombre: str; email: str; telefono: str
    ciudad: str; edad: int; ingresos: float
class ClienteCreate(ClienteBase): pass
class ClienteOut(ClienteBase):
    id: int
    class Config: from_attributes = True

class VehiculoBase(BaseModel):
    marca: str; modelo: str; anio: int; tipo: str
    precio: float; color: str; km: int
    estado: str; sucursal: str; dias_inv: int
class VehiculoCreate(VehiculoBase): pass
class VehiculoOut(VehiculoBase):
    id: int
    class Config: from_attributes = True

class VendedorBase(BaseModel):
    nombre: str; email: str; sucursal: str
class VendedorCreate(VendedorBase): pass
class VendedorOut(VendedorBase):
    id: int
    class Config: from_attributes = True

class CotizacionBase(BaseModel):
    cliente_id: int; vehiculo_id: int
    fecha: date; precio_oferta: float; estado: str
class CotizacionCreate(CotizacionBase): pass
class CotizacionOut(CotizacionBase):
    id: int
    class Config: from_attributes = True

class VentaBase(BaseModel):
    cliente_id: int; vehiculo_id: int; vendedor_id: int
    fecha: date; precio_final: float
class VentaCreate(VentaBase): pass
class VentaOut(VentaBase):
    id: int
    class Config: from_attributes = True

class FinanciamientoBase(BaseModel):
    venta_id: int; banco: str; plazo: int
    tasa: float; mensualidad: float; enganche: float
class FinanciamientoCreate(FinanciamientoBase): pass
class FinanciamientoOut(FinanciamientoBase):
    id: int
    class Config: from_attributes = True

class PagoBase(BaseModel):
    financiamiento_id: int; fecha: date; monto: float; numero_pago: int
class PagoCreate(PagoBase): pass
class PagoOut(PagoBase):
    id: int
    class Config: from_attributes = True

class ServicioBase(BaseModel):
    vehiculo_id: int; tipo: str; fecha: date; costo: float; descripcion: str
class ServicioCreate(ServicioBase): pass
class ServicioOut(ServicioBase):
    id: int
    class Config: from_attributes = True
