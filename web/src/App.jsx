import React from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import CRUDPage   from "./components/CRUDPage";
import Dashboard  from "./pages/Dashboard";
import Analytics  from "./pages/Analytics";
import {
  IconHome, IconUsers, IconCar, IconBadge, IconFileText,
  IconDollar, IconBank, IconTool, IconBarChart
} from "./components/Icons";

const NAV = [
  { section: "General" },
  { to:"/",               label:"Panel de control", Icon:IconHome },
  { section: "Módulos" },
  { to:"/clientes",       label:"Clientes",          Icon:IconUsers },
  { to:"/vehiculos",      label:"Vehículos",          Icon:IconCar },
  { to:"/vendedores",     label:"Vendedores",         Icon:IconBadge },
  { to:"/cotizaciones",   label:"Cotizaciones",       Icon:IconFileText },
  { to:"/ventas",         label:"Ventas",             Icon:IconDollar },
  { to:"/financiamientos",label:"Financiamiento",     Icon:IconBank },
  { to:"/servicios",      label:"Servicios",          Icon:IconTool },
  { section: "Inteligencia" },
  { to:"/analytics",      label:"Análisis ML",        Icon:IconBarChart },
];

const SUCURSALES = ["Toluca Centro","Toluca Norte","Metepec","Lerma"];
const BANCOS     = ["BBVA","Santander","Banamex","HSBC","Scotiabank"];
const PLAZOS     = [
  {value:12,label:"12 meses (1 año)"},
  {value:24,label:"24 meses (2 años)"},
  {value:36,label:"36 meses (3 años)"},
  {value:48,label:"48 meses (4 años)"},
  {value:60,label:"60 meses (5 años)"},
];
const TASAS = [
  {value:0.08, label:"8.0% anual"},
  {value:0.09, label:"9.0% anual"},
  {value:0.10, label:"10.0% anual"},
  {value:0.12, label:"12.0% anual"},
  {value:0.14, label:"14.0% anual"},
  {value:0.16, label:"16.0% anual"},
  {value:0.18, label:"18.0% anual"},
];

// Calcula mensualidad automáticamente dado el formulario actual
const calcMensualidad = (form) => {
  const monto   = Number(form.precio_final || 0) - Number(form.enganche || 0);
  const plazo   = Number(form.plazo || 0);
  const tasa    = Number(form.tasa  || 0);
  if (!monto || !plazo || !tasa) return "";
  const tm = tasa / 12;
  return (monto * tm / (1 - Math.pow(1 + tm, -plazo))).toFixed(2);
};

const calcEnganche = (form) => {
  // Sugerencia: 20% del precio del vehículo — solo pre-rellena si está vacío
  return form.enganche || "";
};

const FIELDS = {
  clientes: [
    { key:"nombre",   label:"Nombre" },
    { key:"email",    label:"Email",     type:"email" },
    { key:"telefono", label:"Teléfono",  placeholder:"55 1234 5678" },
    { key:"ciudad",   label:"Ciudad" },
    { key:"edad",     label:"Edad",      type:"number" },
    { key:"ingresos", label:"Ingresos mensuales ($)", type:"number", currency:true },
  ],

  vehiculos: [
    { key:"marca",    label:"Marca",    options:["Toyota","Nissan","Volkswagen","Honda","Chevrolet","Ford","Mazda","Kia"] },
    { key:"modelo",   label:"Modelo",   placeholder:"Corolla, Jetta, Versa…" },
    { key:"anio",     label:"Año",      type:"number", placeholder:"2024" },
    { key:"tipo",     label:"Tipo",     options:["nuevo","seminuevo"] },
    { key:"precio",   label:"Precio ($)", type:"number", currency:true },
    { key:"color",    label:"Color",    options:["Blanco","Negro","Gris","Plata","Rojo","Azul","Café","Verde"] },
    { key:"km",       label:"Kilometraje", type:"number", placeholder:"0" },
    { key:"estado",   label:"Estado",   options:["disponible","vendido","reservado"] },
    { key:"sucursal", label:"Sucursal", options:SUCURSALES },
    { key:"dias_inv", label:"Días en inventario", type:"number" },
  ],

  vendedores: [
    { key:"nombre",   label:"Nombre completo" },
    { key:"email",    label:"Correo electrónico", type:"email" },
    { key:"sucursal", label:"Sucursal",  options:SUCURSALES },
  ],

  cotizaciones: [
    {
      key:"cliente_id", label:"Cliente",
      fromApi:{ endpoint:"clientes", label: c => `${c.nombre} — ${c.ciudad}` }
    },
    {
      key:"vehiculo_id", label:"Vehículo",
      fromApi:{ endpoint:"vehiculos", label: v => `${v.marca} ${v.modelo} ${v.anio} — $${Number(v.precio).toLocaleString("es-MX")}` }
    },
    { key:"fecha",          label:"Fecha",          type:"date" },
    { key:"precio_oferta",  label:"Precio ofertado ($)", type:"number", currency:true },
    { key:"estado",         label:"Estado",         options:["pendiente","aceptada","rechazada"] },
  ],

  ventas: [
    {
      key:"cliente_id", label:"Cliente",
      fromApi:{ endpoint:"clientes", label: c => `${c.nombre} — ${c.ciudad}` }
    },
    {
      key:"vehiculo_id", label:"Vehículo",
      fromApi:{ endpoint:"vehiculos", label: v => `${v.marca} ${v.modelo} ${v.anio} (${v.tipo}) — $${Number(v.precio).toLocaleString("es-MX")}` }
    },
    {
      key:"vendedor_id", label:"Vendedor",
      fromApi:{ endpoint:"vendedores", label: v => `${v.nombre} — ${v.sucursal}` }
    },
    { key:"fecha",        label:"Fecha de venta", type:"date" },
    { key:"precio_final", label:"Precio final ($)", type:"number", currency:true },
  ],

  financiamientos: [
    {
      key:"venta_id", label:"Venta",
      fromApi:{ endpoint:"ventas", label: v => `Venta #${v.id} — $${Number(v.precio_final).toLocaleString("es-MX")}` }
    },
    { key:"banco",    label:"Banco",       options:BANCOS },
    { key:"plazo",    label:"Plazo",       options:PLAZOS,    type:"number" },
    { key:"tasa",     label:"Tasa anual",  options:TASAS,     type:"number" },
    { key:"enganche", label:"Enganche ($)", type:"number",    placeholder:"Ej: 50000" },
    {
      key:"mensualidad", label:"Mensualidad mensual ($)",
      compute: calcMensualidad,
      currency:true,
    },
  ],

  servicios: [
    {
      key:"vehiculo_id", label:"Vehículo",
      fromApi:{ endpoint:"vehiculos", label: v => `${v.marca} ${v.modelo} ${v.anio} — ${v.estado}` }
    },
    {
      key:"tipo", label:"Tipo de servicio",
      options:["Mantenimiento preventivo","Cambio de aceite","Revisión de frenos",
               "Alineación y balanceo","Lavado y detallado","Revisión eléctrica",
               "Cambio de llantas","Servicio mayor"]
    },
    { key:"fecha",       label:"Fecha",        type:"date" },
    { key:"costo",       label:"Costo ($)",    type:"number", currency:true },
    { key:"descripcion", label:"Descripción",  fullWidth:true, placeholder:"Describe el trabajo realizado…" },
  ],
};

const subtitles = {
  clientes:"Registro y consulta de clientes",
  vehiculos:"Inventario de vehículos nuevos y seminuevos",
  vendedores:"Equipo de ventas por sucursal",
  cotizaciones:"Seguimiento de cotizaciones generadas",
  ventas:"Historial de ventas concretadas",
  financiamientos:"Planes de crédito vinculados a ventas",
  servicios:"Registro de mantenimiento y taller",
};

export default function App() {
  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"><IconCar size={18} color="#fff"/></div>
          <h2>Agencia<br/>Automotriz</h2>
          <span>Sistema de gestión</span>
        </div>
        {NAV.map((item, i) =>
          item.section
            ? <div key={i} className="nav-section"><div className="nav-label">{item.section}</div></div>
            : <NavLink key={item.to} to={item.to} end={item.to==="/"}
                className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>
                <item.Icon size={15}/>
                {item.label}
              </NavLink>
        )}
      </nav>

      <main className="main">
        <Routes>
          <Route path="/"                element={<Dashboard />} />
          <Route path="/clientes"        element={<CRUDPage title="Clientes"       subtitle={subtitles.clientes}        endpoint="clientes"        fields={FIELDS.clientes}/>}/>
          <Route path="/vehiculos"       element={<CRUDPage title="Vehículos"       subtitle={subtitles.vehiculos}       endpoint="vehiculos"       fields={FIELDS.vehiculos}/>}/>
          <Route path="/vendedores"      element={<CRUDPage title="Vendedores"      subtitle={subtitles.vendedores}      endpoint="vendedores"      fields={FIELDS.vendedores}/>}/>
          <Route path="/cotizaciones"    element={<CRUDPage title="Cotizaciones"    subtitle={subtitles.cotizaciones}    endpoint="cotizaciones"    fields={FIELDS.cotizaciones}/>}/>
          <Route path="/ventas"          element={<CRUDPage title="Ventas"          subtitle={subtitles.ventas}          endpoint="ventas"          fields={FIELDS.ventas}/>}/>
          <Route path="/financiamientos" element={<CRUDPage title="Financiamiento"  subtitle={subtitles.financiamientos} endpoint="financiamientos" fields={FIELDS.financiamientos}/>}/>
          <Route path="/servicios"       element={<CRUDPage title="Servicios"       subtitle={subtitles.servicios}       endpoint="servicios"       fields={FIELDS.servicios}/>}/>
          <Route path="/analytics"       element={<Analytics />}/>
        </Routes>
      </main>
    </div>
  );
}