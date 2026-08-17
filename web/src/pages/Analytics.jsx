import React, { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell, LineChart, Line, ReferenceLine
} from "recharts";
import { get } from "../api/client";
import { IconBarChart, IconPackage, IconBrain, IconTarget, IconLayers, IconActivity } from "../components/Icons";

const PALETTE = ["#1d4ed8","#0ea5e9","#7c3aed","#059669","#d97706","#dc2626"];

/* ── Tooltip limpio ──────────────────────────────── */
const Tip = ({ active, payload, label, format }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:"#0f172a",color:"#fff",padding:"8px 12px",borderRadius:8,fontSize:12,boxShadow:"0 4px 20px rgba(0,0,0,.3)"}}>
      <div style={{fontWeight:600,marginBottom:4}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:6,marginTop:2}}>
          <span style={{width:8,height:8,borderRadius:"50%",background:p.color||p.fill,flexShrink:0}}/>
          <span style={{color:"#94a3b8"}}>{p.name}:</span>
          <span style={{fontWeight:600}}>{format ? format(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Barra de importancia ────────────────────────── */
const FEAT_NAMES = {
  anio:"Año del vehículo", km:"Kilometraje", marca_enc:"Marca",
  tipo_enc:"Tipo (nuevo/usado)", dias_inv:"Días en inventario", cliente_edad:"Edad del comprador"
};
const FeatBar = ({ name, value, max }) => (
  <div style={{marginBottom:10}}>
    <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:3}}>
      <span style={{color:"var(--text-2)"}}>{FEAT_NAMES[name]||name}</span>
      <span style={{fontWeight:600,color:"var(--accent)"}}>{(value*100).toFixed(0)}%</span>
    </div>
    <div style={{height:7,background:"#e2e8f0",borderRadius:4,overflow:"hidden"}}>
      <div style={{height:"100%",background:"var(--accent)",borderRadius:4,width:`${(value/max)*100}%`,transition:"width .6s ease"}}/>
    </div>
  </div>
);

/* ── Sección con borde de color ──────────────────── */
const Section = ({ id, eyebrow, title, Icon, color, children }) => (
  <div id={id} className="card" style={{borderTop:`3px solid ${color}`,marginBottom:24,scrollMarginTop:70}}>
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20,paddingBottom:14,borderBottom:"1px solid var(--border)"}}>
      <div style={{width:34,height:34,borderRadius:8,background:`${color}18`,display:"flex",alignItems:"center",justifyContent:"center",color,flexShrink:0}}>
        <Icon size={16}/>
      </div>
      <div>
        <div style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:".1em",color,marginBottom:1}}>{eyebrow}</div>
        <div style={{fontSize:16,fontWeight:700,color:"var(--text)"}}>{title}</div>
      </div>
    </div>
    {children}
  </div>
);

/* ── Stat card simple ────────────────────────────── */
const Stat = ({ value, label, sub, color="#1d4ed8" }) => (
  <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderTop:`3px solid ${color}`,borderRadius:10,padding:"16px 18px",boxShadow:"var(--shadow)"}}>
    <div style={{fontSize:26,fontWeight:700,fontVariantNumeric:"tabular-nums",color:"var(--text)",lineHeight:1}}>{value}</div>
    <div style={{fontSize:12,color:"var(--text-2)",marginTop:6,fontWeight:500}}>{label}</div>
    {sub && <div style={{fontSize:11,color:"var(--text-3)",marginTop:2}}>{sub}</div>}
  </div>
);

/* ── Nota explicativa ────────────────────────────── */
const Note = ({ children }) => (
  <p style={{fontSize:12,color:"var(--text-2)",marginTop:12,padding:"10px 14px",background:"#f8fafc",borderRadius:7,borderLeft:"3px solid #e2e8f0",lineHeight:1.6}}>
    {children}
  </p>
);

const fmt$ = v => `$${Number(v).toLocaleString("es-MX",{minimumFractionDigits:2})}`;
const fmtN = v => Number(v).toLocaleString("es-MX");

export default function Analytics() {
  const [d, setD]       = useState({});
  const [loading, setL] = useState(true);
  const [tab, setTab]   = useState(0);

  const TABS = [
    {label:"Resumen de ventas",          color:"#1d4ed8"},
    {label:"Inventario",                 color:"#0ea5e9"},
    {label:"Predicción de precios",      color:"#7c3aed"},
    {label:"Tipos de clientes",          color:"#059669"},
    {label:"Recomendaciones",            color:"#d97706"},
  ];

  useEffect(() => {
    Promise.all([
      get("/analytics/u1/resumen"),
      get("/analytics/u2/inventario"),
      get("/analytics/u3/prediccion_precio"),
      get("/analytics/u4/segmentacion_clientes"),
      get("/analytics/u3/clasificacion_compra"),
      get("/analytics/u5/recomendacion"),
    ]).then(([r,inv,p,s,c,rc]) => setD({r,inv,p,s,c,rc}))
      .finally(() => setL(false));
  }, []);

  if (loading) return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:320,gap:12,color:"var(--text-3)"}}>
      <IconActivity size={36}/><p style={{fontSize:13}}>Analizando los datos de la agencia...</p>
    </div>
  );

  const {r,inv,p,s,c,rc} = d;

  /* ── Preparar datos ── */
  const modelosData = r?.modelos_top5
    ? Object.entries(r.modelos_top5)
        .sort((a,b)=>b[1]-a[1])
        .map(([k,v])=>({name:k, "Unidades vendidas":v}))
    : [];

  const sucursalData = r?.ventas_por_sucursal
    ? Object.entries(r.ventas_por_sucursal)
        .sort((a,b)=>b[1]-a[1])
        .map(([k,v],i)=>({name:k.replace("Toluca ",""), "Unidades vendidas":v, fill:PALETTE[i]}))
    : [];

  const wcssData = s?.wcss?.map((v,i)=>({
    "Número de grupos":`K=${i+1}`,
    "Qué tan juntos están los clientes":Math.round(v)
  })) || [];

  const kOptimo = s?.k_optimo || 3;

  const featEntries = p?.importancia_features
    ? Object.entries(p.importancia_features).sort((a,b)=>b[1]-a[1])
    : [];
  const featMax = featEntries[0]?.[1] || 1;

  const perfData = rc?.perfil_comprador_por_modelo
    ? Object.entries(rc.perfil_comprador_por_modelo).slice(0,8).map(([m,pd])=>({
        name:m,
        "Edad del comprador (años)": pd.edad_tipica,
        "Ingreso mensual (miles de pesos)": Math.round(pd.ingreso_tipico/1000)
      }))
    : [];

  const CLUSTER_LABELS = ["Grupo 1","Grupo 2","Grupo 3","Grupo 4","Grupo 5"];
  const CLUSTER_COLORS = ["#1d4ed8","#059669","#7c3aed","#d97706","#dc2626"];

  const secciones = ["u1","u2","u3","u4","u5"];

  return (
    <div>
      <div className="page-header">
        <h1>Análisis Inteligente de la Agencia</h1>
        <p>El sistema analiza los datos de ventas, clientes e inventario para ayudarte a tomar mejores decisiones.</p>
      </div>

      {/* Tabs de navegación */}
      <div style={{display:"flex",gap:0,marginBottom:28,background:"var(--surface)",border:"1px solid var(--border)",borderRadius:10,padding:4,overflowX:"auto"}}>
        {TABS.map((t,i)=>(
          <button key={i} onClick={()=>{ setTab(i); document.getElementById(secciones[i])?.scrollIntoView({behavior:"smooth"}); }}
            style={{flex:"0 0 auto",padding:"8px 16px",border:"none",borderRadius:7,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"inherit",
              background: tab===i ? t.color : "transparent",
              color: tab===i ? "#fff" : "var(--text-2)",
              transition:"all .15s"
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════════
          U1 — RESUMEN DE VENTAS
      ════════════════════════════════════════════ */}
      <Section id="u1" eyebrow="Unidad 1 — Análisis exploratorio" title="Resumen de ventas" Icon={IconBarChart} color="#1d4ed8">
        {r?.msg ? <p style={{color:"var(--text-3)"}}>{r.msg}</p> : <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:24}}>
            <Stat value={r?.total_ventas}                                color="#1d4ed8" label="Unidades vendidas"     sub="Total de vehículos vendidos" />
            <Stat value={fmt$(r?.ingreso_total)}                         color="#0ea5e9" label="Ingreso total"         sub="Suma de todas las ventas" />
            <Stat value={fmt$(r?.ticket_promedio)}                       color="#059669" label="Valor promedio por venta" sub="Precio típico de un vehículo" />
            <Stat value={r?.vendedor_top||"—"}                           color="#7c3aed" label="Mejor vendedor"        sub="Mayor número de cierres" />
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
            <div>
              <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>Modelos con más unidades vendidas</div>
              <div style={{fontSize:11,color:"var(--text-3)",marginBottom:10}}>¿Qué modelos prefieren los compradores?</div>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={modelosData} margin={{top:4,right:8,left:48,bottom:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
                  <XAxis dataKey="name" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false}
                    label={{value:"Modelo",position:"insideBottom",offset:-10,fill:"#94a3b8",fontSize:11}}/>
                  <YAxis tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false} width={36}
                    label={{value:"Unidades vendidas",angle:-90,position:"insideLeft",offset:10,fill:"#94a3b8",fontSize:11,dy:55}}/>
                  <Tooltip content={<Tip/>}/>
                  <Bar dataKey="Unidades vendidas" radius={[6,6,0,0]}>
                    {modelosData.map((_,i)=><Cell key={i} fill={PALETTE[i%PALETTE.length]}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <Note><b>Nota:</b> muestra cuántas unidades se vendieron de cada modelo. El más alto es el favorito de los compradores.</Note>
            </div>

            <div>
              <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>Unidades vendidas por sucursal</div>
              <div style={{fontSize:11,color:"var(--text-3)",marginBottom:10}}>¿Qué sucursal genera más ventas?</div>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={sucursalData} layout="vertical" margin={{top:4,right:32,left:8,bottom:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false}/>
                  <XAxis type="number" tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false}
                    label={{value:"Unidades vendidas",position:"insideBottom",offset:-10,fill:"#94a3b8",fontSize:11}}/>
                  <YAxis type="category" dataKey="name" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false} width={60}/>
                  <Tooltip content={<Tip/>}/>
                  <Bar dataKey="Unidades vendidas" radius={[0,6,6,0]}>
                    {sucursalData.map((d,i)=><Cell key={i} fill={d.fill}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <Note><b>Nota:</b> compara cuántas unidades se vendieron en cada sucursal. Útil para detectar dónde enfocar esfuerzos.</Note>
            </div>
          </div>
        </>}
      </Section>

      {/* ════════════════════════════════════════════
          U2 — INVENTARIO
      ════════════════════════════════════════════ */}
      <Section id="u2" eyebrow="Unidad 2 — Preparación de datos e inventario" title="Estado actual del inventario" Icon={IconPackage} color="#0ea5e9">
        {inv?.msg ? <p style={{color:"var(--text-3)"}}>{inv.msg}</p> : <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12,marginBottom:20}}>
            <Stat value={fmtN(inv?.total_disponibles)}             color="#0ea5e9"  label="Vehículos disponibles"    sub="Listos para venderse hoy" />
            <Stat value={fmt$(inv?.valor_inventario)}              color="#1d4ed8"  label="Valor total en inventario" sub="Capital en stock" />
            <Stat value={`${inv?.dias_promedio_inv} días`}         color="#d97706"  label="Tiempo promedio en piso"  sub="Días hasta ser vendido" />
            <Stat value={inv?.vehiculos_rezagados_mas60dias?.length||0} color="#dc2626" label="Vehículos estancados" sub="Más de 60 días sin venderse" />
          </div>

          {inv?.vehiculos_rezagados_mas60dias?.length > 0 && <>
            <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>Vehículos que llevan más de 60 días sin venderse</div>
            <div style={{fontSize:11,color:"var(--text-3)",marginBottom:12}}>Estos vehículos requieren atención: descuentos, reubicación o estrategia de venta diferente.</div>
            <div style={{overflowX:"auto"}}>
              <table>
                <thead>
                  <tr>
                    <th>Marca</th><th>Modelo</th><th>Año</th>
                    <th>Precio</th><th>Días en inventario</th><th>Sucursal</th>
                  </tr>
                </thead>
                <tbody>
                  {inv.vehiculos_rezagados_mas60dias.slice(0,8).map(v=>(
                    <tr key={v.id}>
                      <td style={{fontWeight:500}}>{v.marca}</td>
                      <td>{v.modelo}</td>
                      <td>{v.anio||"—"}</td>
                      <td>{fmt$(v.precio)}</td>
                      <td>
                        <span style={{display:"inline-flex",alignItems:"center",gap:5}}>
                          <span style={{width:8,height:8,borderRadius:"50%",background: v.dias_inv>120?"#dc2626":"#d97706",flexShrink:0}}/>
                          <span className={`badge ${v.dias_inv>120?"badge-red":"badge-yellow"}`}>{v.dias_inv} días</span>
                        </span>
                      </td>
                      <td>{v.sucursal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Note><b>¿Qué hacer?</b> Los vehículos marcados en rojo llevan más de 4 meses. Considera ofertas especiales, cambio de precio o transferirlos a otra sucursal con mayor demanda.</Note>
          </>}
        </>}
      </Section>

      {/* ════════════════════════════════════════════
          U3 — PREDICCIÓN DE PRECIOS + COMPRA
      ════════════════════════════════════════════ */}
      <Section id="u3" eyebrow="Unidad 3 — Análisis supervisado (predicción)" title="¿A qué precio se venderá un vehículo y quién comprará?" Icon={IconBrain} color="#7c3aed">
        <div style={{padding:"12px 16px",background:"#faf5ff",borderRadius:8,marginBottom:20,border:"1px solid #e9d5ff"}}>
          <p style={{fontSize:13,color:"#581c87",lineHeight:1.6}}>
            <b>¿Qué es esto?</b> El sistema aprendió de las ventas anteriores para estimar a qué precio se podría vender un vehículo
            y qué tan probable es que un cliente compre. Esto ayuda a fijar precios competitivos y enfocar los esfuerzos de venta.
          </p>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
          {/* Predicción precio */}
          <div>
            <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>Precisión al estimar el precio de venta</div>
            <div style={{fontSize:11,color:"var(--text-3)",marginBottom:14}}>Qué tan bien predice el modelo el precio real</div>
            {p?.msg ? <p style={{color:"var(--text-3)"}}>{p.msg}</p> : <>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
                <div style={{background:"#faf5ff",border:"1px solid #e9d5ff",borderRadius:9,padding:"14px 16px"}}>
                  <div style={{fontSize:24,fontWeight:700,color:"#7c3aed"}}>{p?.R2}</div>
                  <div style={{fontSize:12,fontWeight:600,marginTop:4}}>Precisión del modelo</div>
                  <div style={{fontSize:11,color:"var(--text-3)",marginTop:2}}>
                    {p?.R2 >= 0.8 ? "Muy buena precisión" : p?.R2 >= 0.6 ? "Precisión aceptable" : "Precisión moderada"}
                  </div>
                </div>
                <div style={{background:"#faf5ff",border:"1px solid #e9d5ff",borderRadius:9,padding:"14px 16px"}}>
                  <div style={{fontSize:24,fontWeight:700,color:"#7c3aed"}}>{fmt$(p?.MAE)}</div>
                  <div style={{fontSize:12,fontWeight:600,marginTop:4}}>Error promedio</div>
                  <div style={{fontSize:11,color:"var(--text-3)",marginTop:2}}>Diferencia típica vs precio real</div>
                </div>
              </div>

              <div style={{fontSize:12,fontWeight:600,color:"var(--text-2)",marginBottom:10}}>
                ¿Qué factores influyen más en el precio?
              </div>
              {featEntries.map(([k,v])=><FeatBar key={k} name={k} value={v} max={featMax}/>)}
              <Note><b>Cómo leerlo:</b> el porcentaje indica cuánto influye cada factor en el precio final. Por ejemplo, si "Año del vehículo" tiene 45%, significa que los vehículos más nuevos tienden a costar más.</Note>
            </>}
          </div>

          {/* Clasificación compra */}
          <div>
            <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>¿Qué probabilidad tiene un cliente de comprar?</div>
            <div style={{fontSize:11,color:"var(--text-3)",marginBottom:14}}>El sistema identifica clientes con mayor disposición a cerrar una venta</div>
            {c?.msg ? <p style={{color:"var(--text-3)"}}>{c.msg}</p> : <>
              <div style={{display:"flex",alignItems:"center",justifyContent:"center",padding:"20px 0 14px"}}>
                <div style={{textAlign:"center"}}>
                  {/* Gauge visual */}
                  <div style={{position:"relative",width:140,height:140,margin:"0 auto 16px"}}>
                    <svg width="140" height="140" viewBox="0 0 140 140">
                      <circle cx="70" cy="70" r="56" fill="none" stroke="#e2e8f0" strokeWidth="14"/>
                      <circle cx="70" cy="70" r="56" fill="none" stroke="#7c3aed" strokeWidth="14"
                        strokeDasharray={`${(c?.accuracy||0)*351.9} 351.9`}
                        strokeLinecap="round"
                        transform="rotate(-90 70 70)"
                        style={{transition:"stroke-dasharray .8s ease"}}/>
                    </svg>
                    <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
                      <div style={{fontSize:26,fontWeight:700,color:"#7c3aed"}}>{((c?.accuracy||0)*100).toFixed(0)}%</div>
                      <div style={{fontSize:10,color:"var(--text-3)"}}>precisión</div>
                    </div>
                  </div>
                  <div style={{fontWeight:600,fontSize:13}}>
                    {(c?.accuracy||0)>=0.75 ? "El modelo predice bien" : "Precisión moderada"}
                  </div>
                  <div style={{fontSize:11,color:"var(--text-2)",marginTop:4,maxWidth:220,margin:"6px auto 0"}}>
                    De cada 10 clientes analizados, el sistema acierta en {Math.round((c?.accuracy||0)*10)} quién comprará
                  </div>
                </div>
              </div>
              <Note><b>¿Para qué sirve?</b> El equipo de ventas puede priorizar a los clientes con mayor probabilidad de compra y dedicarles más tiempo y atención.</Note>
            </>}
          </div>
        </div>
      </Section>

      {/* ════════════════════════════════════════════
          U4 — SEGMENTACIÓN
      ════════════════════════════════════════════ */}
      <Section id="u4" eyebrow="Unidad 4 — Análisis no supervisado" title="Tipos de clientes encontrados" Icon={IconTarget} color="#059669">
        <div style={{padding:"12px 16px",background:"#f0fdf4",borderRadius:8,marginBottom:20,border:"1px solid #bbf7d0"}}>
          <p style={{fontSize:13,color:"#14532d",lineHeight:1.6}}>
            <b>¿Qué es esto?</b> El sistema agrupó automáticamente a los clientes según su edad e ingresos,
            sin que nadie le dijera cómo hacerlo. Esto revela qué tipos de compradores visitan la agencia
            y permite personalizar la oferta para cada grupo.
          </p>
        </div>

        {s?.msg ? <p style={{color:"var(--text-3)"}}>{s.msg}</p> : <>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:24}}>
            <Stat value={s?.k_optimo} color="#059669" label="Número de grupos de clientes" sub="Cantidad óptima encontrada"/>
            <Stat value={s?.silueta} color="#059669"
              label="Qué tan bien separados están los grupos"
              sub={(s?.silueta||0)>0.5 ? "Los grupos son claramente distintos" : "Los grupos se parecen un poco entre sí"}/>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
            <div>
              <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>Cómo decidimos cuántos tipos de clientes usar</div>
              <div style={{fontSize:11,color:"var(--text-3)",marginBottom:10}}>Buscamos el punto donde agregar más grupos ya no aporta mejora significativa</div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={wcssData} margin={{top:8,right:16,left:56,bottom:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                  <XAxis dataKey="Número de grupos" tick={{fontSize:12,fill:"#64748b"}} axisLine={false} tickLine={false}
                    label={{value:"Número de grupos",position:"insideBottom",offset:-10,fill:"#94a3b8",fontSize:11}}/>
                  <YAxis tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false} width={36}
                    label={{value:"Dispersión entre clientes",angle:-90,position:"insideLeft",offset:1,fill:"#94a3b8",fontSize:11,dy:75}}/>
                  <Tooltip content={<Tip/>}/>
                  <ReferenceLine x={`K=${kOptimo}`} stroke="#059669" strokeDasharray="4 3"
                    label={{value:"Elegimos este",position:"mid",fill:"#059669",fontSize:11,fontWeight:600}}/>
                  <Line type="monotone" dataKey="Qué tan juntos están los clientes"
                    stroke="#059669" strokeWidth={2.5}
                    dot={{r:5,fill:"#059669",stroke:"#fff",strokeWidth:2}} activeDot={{r:7}}/>
                </LineChart>
              </ResponsiveContainer>
              <Note><b>En palabras simples:</b> probamos distintas cantidades de grupos y elegimos el punto donde agregar otro grupo ya aporta poca mejora.</Note>
            </div>

            <div>
              <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>Tipos de clientes encontrados</div>
              <div style={{fontSize:11,color:"var(--text-3)",marginBottom:12}}>Cada grupo tiene características de edad e ingresos similares</div>
              {s?.perfiles && Object.entries(s.perfiles).map(([k,v],i)=>(
                <div key={k} style={{
                  padding:"14px 16px", borderRadius:9, marginBottom:10,
                  background: i===0?"#eff6ff":i===1?"#f0fdf4":"#faf5ff",
                  borderLeft:`4px solid ${CLUSTER_COLORS[i]}`
                }}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                    <span style={{width:10,height:10,borderRadius:"50%",background:CLUSTER_COLORS[i],flexShrink:0}}/>
                    <span style={{fontWeight:700,fontSize:13,color:CLUSTER_COLORS[i]}}>{CLUSTER_LABELS[i]} — {v.n} clientes</span>
                  </div>
                  <div style={{fontSize:12,color:"var(--text-2)"}}>
                    Edad promedio: <b>{v.edad} años</b>
                    &nbsp;&nbsp;|&nbsp;&nbsp;
                    Ingreso mensual aproximado: <b>${Number(v.ingresos).toLocaleString("es-MX",{minimumFractionDigits:1})}</b>
                  </div>
                </div>
              ))}
              <Note><b>¿Cómo usarlo?</b> Adapta la oferta de vehículos, planes de financiamiento y mensajes de marketing al perfil de cada grupo.</Note>
            </div>
          </div>
        </>}
      </Section>

      {/* ════════════════════════════════════════════
          U5 — RECOMENDACIONES
      ════════════════════════════════════════════ */}
      <Section id="u5" eyebrow="Unidad 5 — Pipeline completo" title="Recomendaciones de vehículos" Icon={IconLayers} color="#d97706">
        <div style={{padding:"12px 16px",background:"#fffbeb",borderRadius:8,marginBottom:20,border:"1px solid #fde68a"}}>
          <p style={{fontSize:13,color:"#78350f",lineHeight:1.6}}>
            <b>¿Qué es esto?</b> Usando todo el análisis anterior, el sistema identifica qué tipo de comprador
            suele elegir cada modelo. Esto permite al vendedor sugerir el vehículo más adecuado para cada cliente desde el primer momento.
          </p>
        </div>

        {rc?.msg ? <p style={{color:"var(--text-3)"}}>{rc.msg}</p> : <>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
            <div>
              <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>Edad e ingreso de quienes compran cada modelo</div>
              <div style={{fontSize:11,color:"var(--text-3)",marginBottom:10}}>¿Para qué sirve? Muestra qué tipo de comprador suele elegir cada modelo para personalizar la oferta y el financiamiento.</div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={perfData} margin={{top:4,right:48,left:48,bottom:20}}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false}/>
                  <XAxis dataKey="name" tick={{fontSize:11,fill:"#64748b"}} axisLine={false} tickLine={false}
                    label={{value:"Modelo del vehículo",position:"insideBottom",offset:-10,fill:"#94a3b8",fontSize:11}}/>
                  <YAxis yAxisId="l" tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false} width={36}
                    label={{value:"Edad (años)",angle:-90,position:"insideLeft",offset:10,fill:"#94a3b8",fontSize:11,dy:40}}/>
                  <YAxis yAxisId="r" orientation="right" tick={{fontSize:11,fill:"#94a3b8"}} axisLine={false} tickLine={false} width={36}
                    label={{value:"Ingreso (miles $)",angle:90,position:"insideRight",offset:10,fill:"#94a3b8",fontSize:11,dy:50}}/>
                  <Tooltip content={<Tip/>}/>
                  <Bar yAxisId="l" dataKey="Edad del comprador (años)"        fill="#d97706" radius={[4,4,0,0]} barSize={12}/>
                  <Bar yAxisId="r" dataKey="Ingreso mensual (miles de pesos)" fill="#1d4ed8" radius={[4,4,0,0]} barSize={12}/>
                </BarChart>
              </ResponsiveContainer>
              <div style={{display:"flex",gap:16,marginTop:6}}>
                {[["#d97706","Edad del comprador (años)"],["#1d4ed8","Ingreso mensual (miles de pesos)"]].map(([col,lbl])=>(
                  <span key={lbl} style={{fontSize:11,color:"#64748b",display:"flex",alignItems:"center",gap:5}}>
                    <span style={{width:10,height:10,background:col,borderRadius:2,display:"inline-block"}}/>
                    {lbl}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>Vehículos disponibles para vender hoy</div>
              <div style={{fontSize:11,color:"var(--text-3)",marginBottom:10}}>Modelos que están en inventario y listos para ofrecerse</div>
              <div style={{marginBottom:20}}>
                {rc?.vehiculos_disponibles?.map(v=>(
                  <span key={v} style={{display:"inline-block",background:"#fff",border:"1px solid var(--border)",
                    borderRadius:6,padding:"4px 10px",margin:3,fontSize:12,fontWeight:500}}>{v}</span>
                ))}
              </div>

              <div style={{fontWeight:600,fontSize:13,marginBottom:10}}>Cómo se construye una recomendación</div>
              {[
                "Ordenamos y limpiamos la información",
                "Revisamos las ventas y encontramos patrones",
                "Agrupamos clientes con necesidades parecidas",
                "Estimamos el precio de los vehículos",
                "Calculamos qué tan probable es que compren",
                "Recomendamos los vehículos más adecuados para cada cliente",
              ].map((step,i)=>(
                <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10,marginBottom:8}}>
                  <div style={{width:22,height:22,borderRadius:"50%",background:"#fff7ed",border:"2px solid #d97706",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    fontSize:11,fontWeight:700,color:"#d97706",flexShrink:0}}>{i+1}</div>
                  <span style={{fontSize:12,color:"var(--text-2)",paddingTop:2,lineHeight:1.5}}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <hr style={{border:"none",borderTop:"1px solid var(--border)",margin:"20px 0"}}/>
          <div style={{fontWeight:600,fontSize:13,marginBottom:12}}>Qué partes del análisis se aplicaron</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10}}>
            {[
              ["U1","#1d4ed8","Entender qué se está vendiendo y dónde."],
              ["U2","#0ea5e9","Ordenar y preparar la información para analizarla."],
              ["U3","#7c3aed","Estimar precios y anticipar posibles compras."],
              ["U4","#059669","Encontrar grupos de clientes con características parecidas."],
              ["U5","#d97706","Usar todo lo anterior para recomendar vehículos."],
            ].map(([u,col,desc])=>(
              <div key={u} style={{background:`${col}0a`,border:`1px solid ${col}30`,borderRadius:9,padding:"12px 14px"}}>
                <div style={{fontSize:11,fontWeight:700,color:col,marginBottom:4}}>{u}</div>
                <div style={{fontSize:12,color:"var(--text-2)",lineHeight:1.5}}>{desc}</div>
              </div>
            ))}
          </div>

          <Note>
            <b>En pocas palabras:</b> primero ordenamos la información, después buscamos patrones,
            agrupamos clientes parecidos, estimamos precios, anticipamos compras y finalmente recomendamos
            los vehículos que mejor encajan con cada cliente.
          </Note>
        </>}
      </Section>
    </div>
  );
}