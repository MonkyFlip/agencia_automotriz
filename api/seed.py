"""
seed.py — poblar la base de datos con datos sintéticos realistas
Ejecutar: python seed.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault("DATABASE_URL", "postgresql://admin:admin123@localhost:5432/agencia")

from faker import Faker
import random
from datetime import date, timedelta
from db.database import engine, SessionLocal
from models.models import Base, Cliente, Vehiculo, Vendedor, Cotizacion, Venta, Financiamiento, Pago, Servicio

fake = Faker("es_MX")
random.seed(42)

Base.metadata.create_all(bind=engine)
db = SessionLocal()

marcas  = ["Toyota","Nissan","Volkswagen","Honda","Chevrolet","Ford","Mazda","Kia"]
modelos = {"Toyota":["Corolla","Camry","RAV4"],"Nissan":["Versa","Sentra","X-Trail"],
           "Volkswagen":["Jetta","Polo","Tiguan"],"Honda":["Civic","CR-V","HR-V"],
           "Chevrolet":["Aveo","Spark","Trax"],"Ford":["Fiesta","Focus","Escape"],
           "Mazda":["Mazda3","CX-5","CX-30"],"Kia":["Rio","Forte","Sportage"]}
sucursales = ["Toluca Centro","Toluca Norte","Metepec","Lerma"]
bancos     = ["BBVA","Santander","Banamex","HSBC","Scotiabank"]

# Clientes
clientes = []
for _ in range(80):
    c = Cliente(nombre=fake.name(), email=fake.unique.email(),
                telefono=fake.phone_number()[:20],
                ciudad=fake.city(), edad=random.randint(22, 65),
                ingresos=round(random.uniform(8000, 80000), 2))
    db.add(c); clientes.append(c)
db.commit()

# Vendedores
vendedores = []
for _ in range(12):
    v = Vendedor(nombre=fake.name(), email=fake.unique.email(),
                 sucursal=random.choice(sucursales))
    db.add(v); vendedores.append(v)
db.commit()

# Vehículos
vehiculos = []
for _ in range(60):
    marca = random.choice(marcas)
    modelo = random.choice(modelos[marca])
    tipo = random.choice(["nuevo","seminuevo"])
    precio = round(random.uniform(180000, 650000), 2) if tipo=="nuevo" else round(random.uniform(80000, 350000), 2)
    v = Vehiculo(marca=marca, modelo=modelo, anio=random.randint(2018, 2025),
                 tipo=tipo, precio=precio, color=fake.color_name(),
                 km=0 if tipo=="nuevo" else random.randint(5000,120000),
                 estado=random.choice(["disponible","disponible","disponible","vendido","reservado"]),
                 sucursal=random.choice(sucursales),
                 dias_inv=random.randint(0, 180))
    db.add(v); vehiculos.append(v)
db.commit()

# Ventas + cotizaciones + financiamientos + pagos
base_date = date.today() - timedelta(days=365)
for _ in range(50):
    cl  = random.choice(clientes)
    vh  = random.choice(vehiculos)
    vd  = random.choice(vendedores)
    fv  = base_date + timedelta(days=random.randint(0, 365))

    cot = Cotizacion(cliente_id=cl.id, vehiculo_id=vh.id,
                     fecha=fv - timedelta(days=random.randint(1,15)),
                     precio_oferta=round(vh.precio * random.uniform(0.92, 1.0), 2),
                     estado="aceptada")
    db.add(cot)

    venta = Venta(cliente_id=cl.id, vehiculo_id=vh.id, vendedor_id=vd.id,
                  fecha=fv, precio_final=round(vh.precio * random.uniform(0.93, 1.0), 2))
    db.add(venta); db.flush()

    if random.random() > 0.4:
        enganche = round(venta.precio_final * random.uniform(0.1, 0.3), 2)
        plazo    = random.choice([12, 24, 36, 48, 60])
        tasa     = round(random.uniform(0.08, 0.18), 4)
        monto    = venta.precio_final - enganche
        mens     = round((monto * tasa/12) / (1 - (1+tasa/12)**(-plazo)), 2)
        fin = Financiamiento(venta_id=venta.id, banco=random.choice(bancos),
                             plazo=plazo, tasa=tasa, mensualidad=mens, enganche=enganche)
        db.add(fin); db.flush()
        for n in range(1, random.randint(2, 6)):
            db.add(Pago(financiamiento_id=fin.id,
                        fecha=fv + timedelta(days=30*n),
                        monto=mens, numero_pago=n))

# Servicios
tipos_srv = ["Mantenimiento","Cambio de aceite","Revisión de frenos","Alineación","Lavado"]
for _ in range(30):
    db.add(Servicio(vehiculo_id=random.choice(vehiculos).id,
                    tipo=random.choice(tipos_srv),
                    fecha=base_date + timedelta(days=random.randint(0,365)),
                    costo=round(random.uniform(300, 5000), 2),
                    descripcion=fake.sentence()))
db.commit()
db.close()
print(f"✓ Seed completado: {len(clientes)} clientes, {len(vehiculos)} vehículos, 50 ventas")
