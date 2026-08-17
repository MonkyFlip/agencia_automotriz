from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, Text, Enum
from sqlalchemy.orm import relationship
from db.database import Base
import enum

class EstadoVehiculo(str, enum.Enum):
    disponible = "disponible"
    vendido    = "vendido"
    reservado  = "reservado"

class Cliente(Base):
    __tablename__ = "clientes"
    id         = Column(Integer, primary_key=True, index=True)
    nombre     = Column(String(100))
    email      = Column(String(100), unique=True)
    telefono   = Column(String(20))
    ciudad     = Column(String(60))
    edad       = Column(Integer)
    ingresos   = Column(Float)
    cotizaciones = relationship("Cotizacion", back_populates="cliente")
    ventas       = relationship("Venta",      back_populates="cliente")

class Vehiculo(Base):
    __tablename__ = "vehiculos"
    id         = Column(Integer, primary_key=True, index=True)
    marca      = Column(String(50))
    modelo     = Column(String(50))
    anio       = Column(Integer)
    tipo       = Column(String(20))   # nuevo / seminuevo
    precio     = Column(Float)
    color      = Column(String(30))
    km         = Column(Integer, default=0)
    estado     = Column(String(20), default="disponible")
    sucursal   = Column(String(60))
    dias_inv   = Column(Integer, default=0)
    cotizaciones = relationship("Cotizacion", back_populates="vehiculo")
    ventas       = relationship("Venta",      back_populates="vehiculo")

class Vendedor(Base):
    __tablename__ = "vendedores"
    id         = Column(Integer, primary_key=True, index=True)
    nombre     = Column(String(100))
    email      = Column(String(100))
    sucursal   = Column(String(60))
    ventas     = relationship("Venta", back_populates="vendedor")

class Cotizacion(Base):
    __tablename__ = "cotizaciones"
    id           = Column(Integer, primary_key=True, index=True)
    cliente_id   = Column(Integer, ForeignKey("clientes.id"))
    vehiculo_id  = Column(Integer, ForeignKey("vehiculos.id"))
    fecha        = Column(Date)
    precio_oferta = Column(Float)
    estado       = Column(String(20), default="pendiente")  # pendiente/aceptada/rechazada
    cliente      = relationship("Cliente",  back_populates="cotizaciones")
    vehiculo     = relationship("Vehiculo", back_populates="cotizaciones")

class Venta(Base):
    __tablename__ = "ventas"
    id           = Column(Integer, primary_key=True, index=True)
    cliente_id   = Column(Integer, ForeignKey("clientes.id"))
    vehiculo_id  = Column(Integer, ForeignKey("vehiculos.id"))
    vendedor_id  = Column(Integer, ForeignKey("vendedores.id"))
    fecha        = Column(Date)
    precio_final = Column(Float)
    cliente      = relationship("Cliente",  back_populates="ventas")
    vehiculo     = relationship("Vehiculo", back_populates="ventas")
    vendedor     = relationship("Vendedor", back_populates="ventas")
    financiamiento = relationship("Financiamiento", back_populates="venta", uselist=False)

class Financiamiento(Base):
    __tablename__ = "financiamientos"
    id         = Column(Integer, primary_key=True, index=True)
    venta_id   = Column(Integer, ForeignKey("ventas.id"))
    banco      = Column(String(60))
    plazo      = Column(Integer)   # meses
    tasa       = Column(Float)
    mensualidad = Column(Float)
    enganche   = Column(Float)
    venta      = relationship("Venta", back_populates="financiamiento")
    pagos      = relationship("Pago",  back_populates="financiamiento")

class Pago(Base):
    __tablename__ = "pagos"
    id               = Column(Integer, primary_key=True, index=True)
    financiamiento_id = Column(Integer, ForeignKey("financiamientos.id"))
    fecha            = Column(Date)
    monto            = Column(Float)
    numero_pago      = Column(Integer)
    financiamiento   = relationship("Financiamiento", back_populates="pagos")

class Servicio(Base):
    __tablename__ = "servicios"
    id          = Column(Integer, primary_key=True, index=True)
    vehiculo_id = Column(Integer, ForeignKey("vehiculos.id"))
    tipo        = Column(String(60))
    fecha       = Column(Date)
    costo       = Column(Float)
    descripcion = Column(Text)
