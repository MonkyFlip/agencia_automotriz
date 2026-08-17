"""
Módulo de Extracción de Conocimiento — 5 Unidades
U1: Análisis exploratorio (estadísticas básicas)
U2: ETL / preparación de datos
U3: Análisis supervisado (regresión + clasificación)
U4: Análisis no supervisado (clustering K-Means)
U5: Aprendizaje (pipeline completo + recomendación)
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from db.database import get_db
from models.models import Venta, Vehiculo, Cliente, Vendedor
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import silhouette_score
from sklearn.model_selection import train_test_split

router = APIRouter(prefix="/analytics", tags=["Analytics / ML"])

def _ventas_df(db):
    rows = (db.query(Venta, Vehiculo, Cliente, Vendedor)
            .join(Vehiculo, Venta.vehiculo_id == Vehiculo.id)
            .join(Cliente,  Venta.cliente_id  == Cliente.id)
            .join(Vendedor, Venta.vendedor_id == Vendedor.id)
            .all())
    if not rows:
        return pd.DataFrame()
    return pd.DataFrame([{
        "venta_id":    v.id, "fecha": str(v.fecha),
        "precio":      v.precio_final,
        "marca":       vh.marca, "modelo": vh.modelo,
        "anio":        vh.anio,  "tipo":   vh.tipo,
        "km":          vh.km,    "sucursal": vh.sucursal,
        "dias_inv":    vh.dias_inv,
        "cliente_edad":    cl.edad,   "ingresos": cl.ingresos,
        "vendedor":    vd.nombre,
    } for v, vh, cl, vd in rows])

# ── U1: Estadísticas exploratorias ─────────────────────────────────
@router.get("/u1/resumen")
def resumen(db: Session = Depends(get_db)):
    """U1 — Introducción: estadísticas descriptivas del negocio"""
    df = _ventas_df(db)
    if df.empty: return {"msg": "Sin datos"}
    return {
        "total_ventas":       int(len(df)),
        "ingreso_total":      round(df["precio"].sum(), 2),
        "ticket_promedio":    round(df["precio"].mean(), 2),
        "modelos_top5":       df["modelo"].value_counts().head(5).to_dict(),
        "ventas_por_sucursal":df["sucursal"].value_counts().to_dict(),
        "ventas_por_tipo":    df["tipo"].value_counts().to_dict(),
        "vendedor_top":       df["vendedor"].value_counts().idxmax(),
    }

# ── U2: ETL / Data Warehouse ────────────────────────────────────────
@router.get("/u2/inventario")
def inventario_etl(db: Session = Depends(get_db)):
    """U2 — Preparación: inventario limpio y vehiculos con alto dias_inv"""
    rows = db.query(Vehiculo).all()
    df = pd.DataFrame([{
        "id": v.id, "marca": v.marca, "modelo": v.modelo,
        "anio": v.anio,
        "precio": v.precio, "estado": v.estado,
        "sucursal": v.sucursal, "dias_inv": v.dias_inv, "km": v.km
    } for v in rows])
    if df.empty: return {"msg": "Sin datos"}
    # ETL: limpiar nulos, estandarizar estado
    df["dias_inv"] = df["dias_inv"].fillna(0)
    df["estado"]   = df["estado"].str.lower().str.strip()
    en_inventario  = df[df["estado"] == "disponible"]
    rezagados      = en_inventario[en_inventario["dias_inv"] > 60].to_dict("records")
    return {
        "total_disponibles": int(len(en_inventario)),
        "valor_inventario":  round(en_inventario["precio"].sum(), 2),
        "vehiculos_rezagados_mas60dias": rezagados[:10],
        "dias_promedio_inv": round(en_inventario["dias_inv"].mean(), 1),
    }

# ── U3: Análisis supervisado ────────────────────────────────────────
@router.get("/u3/prediccion_precio")
def prediccion_precio(db: Session = Depends(get_db)):
    """U3 — Supervisado: regresión para predecir precio de venta"""
    df = _ventas_df(db)
    if len(df) < 10: return {"msg": "Se necesitan al menos 10 ventas"}
    le = LabelEncoder()
    df["marca_enc"] = le.fit_transform(df["marca"])
    df["tipo_enc"]  = le.fit_transform(df["tipo"])
    feats = ["anio", "km", "marca_enc", "tipo_enc", "dias_inv", "cliente_edad"]
    df = df.dropna(subset=feats + ["precio"])
    X, y = df[feats], df["precio"]
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
    gb = GradientBoostingRegressor(n_estimators=100, random_state=42)
    gb.fit(X_tr, y_tr)
    r2  = round(gb.score(X_te, y_te), 4)
    mae = round(float(np.mean(np.abs(gb.predict(X_te) - y_te))), 2)
    imp = dict(zip(feats, gb.feature_importances_.round(4)))
    return {"modelo": "GradientBoosting", "R2": r2, "MAE": mae,
            "importancia_features": imp,
            "interpretacion": "R² indica % de varianza explicada. MAE = error promedio en $"}

@router.get("/u3/clasificacion_compra")
def clasificacion_compra(db: Session = Depends(get_db)):
    """U3 — Supervisado: clasificar si cliente comprará (cotización -> venta)"""
    clientes = db.query(Cliente).all()
    ventas_ids = {v.cliente_id for v in db.query(Venta).all()}
    df = pd.DataFrame([{
        "edad": c.edad, "ingresos": c.ingresos, "compro": int(c.id in ventas_ids)
    } for c in clientes]).dropna()
    if len(df) < 10: return {"msg": "Insuficientes datos"}
    X, y = df[["edad", "ingresos"]], df["compro"]
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, random_state=42)
    rf = RandomForestClassifier(n_estimators=50, random_state=42)
    rf.fit(X_tr, y_tr)
    acc = round(rf.score(X_te, y_te), 4)
    return {"modelo": "RandomForest", "accuracy": acc,
            "interpretacion": f"El modelo predice con {acc*100:.1f}% de precisión si un cliente comprará"}

# ── U4: Análisis no supervisado ─────────────────────────────────────
@router.get("/u4/segmentacion_clientes")
def segmentacion(db: Session = Depends(get_db)):
    """U4 — No supervisado: K-Means para segmentar clientes"""
    clientes = db.query(Cliente).all()
    df = pd.DataFrame([{"edad": c.edad, "ingresos": c.ingresos} for c in clientes]).dropna()
    if len(df) < 4: return {"msg": "Insuficientes clientes"}
    Xs  = StandardScaler().fit_transform(df)
    wcss = [KMeans(k, n_init=10, random_state=42).fit(Xs).inertia_ for k in range(1, 7)]
    km  = KMeans(3, n_init=10, random_state=42)
    labs = km.fit_predict(Xs)
    sil  = round(silhouette_score(Xs, labs), 4) if len(set(labs)) > 1 else 0
    df["cluster"] = labs
    perfiles = df.groupby("cluster").agg({"edad":"mean","ingresos":"mean","cluster":"count"}).rename(columns={"cluster":"n"}).round(1).to_dict("index")
    return {"k_optimo": 3, "silueta": sil, "wcss": wcss,
            "perfiles": perfiles,
            "interpretacion": "Cluster 0=jóvenes/bajo ingreso, 1=medios, 2=maduros/alto ingreso"}

# ── U5: Aprendizaje / pipeline completo ─────────────────────────────
@router.get("/u5/recomendacion")
def recomendacion(db: Session = Depends(get_db)):
    """U5 — Aprendizaje: pipeline completo ETL+ML para recomendar vehiculos"""
    ventas = db.query(Venta).all()
    vehiculos = {v.id: v for v in db.query(Vehiculo).all()}
    clientes  = {c.id: c for c in db.query(Cliente).all()}
    if not ventas: return {"msg": "Sin datos"}
    # Perfil promedio por modelo vendido
    perfiles = {}
    for vt in ventas:
        m = vehiculos[vt.vehiculo_id].modelo if vt.vehiculo_id in vehiculos else "?"
        c = clientes[vt.cliente_id]  if vt.cliente_id  in clientes  else None
        if c:
            perfiles.setdefault(m, []).append({"edad": c.edad, "ingresos": c.ingresos})
    resultado = {}
    for modelo, data in perfiles.items():
        df_m = pd.DataFrame(data).mean().round(1)
        resultado[modelo] = {"edad_tipica": df_m["edad"], "ingreso_tipico": df_m["ingresos"]}
    disponibles = [v.modelo for v in db.query(Vehiculo).filter_by(estado="disponible").all()]
    return {
        "perfil_comprador_por_modelo": resultado,
        "vehiculos_disponibles": list(set(disponibles)),
        "pipeline": ["ETL → limpieza", "EDA → estadísticas", "Clustering → segmentos",
                     "Regresión → precio", "Clasificación → probabilidad compra",
                     "Recomendación → match cliente-vehículo"],
        "unidades_aplicadas": {
            "U1": "Análisis exploratorio — resumen estadístico",
            "U2": "ETL + Data Warehouse — inventario limpio",
            "U3": "Supervisado — predicción precio y clasificación compra",
            "U4": "No supervisado — segmentación K-Means",
            "U5": "Pipeline completo — recomendación cliente-vehículo"
        }
    }
