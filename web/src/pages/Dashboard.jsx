import React from "react";
import { useNavigate } from "react-router-dom";
import {
  IconUsers, IconCar, IconBadge, IconFileText,
  IconDollar, IconBank, IconTool, IconBarChart
} from "../components/Icons";

const modules = [
  { to:"/clientes",       label:"Clientes",       desc:"Gestión de clientes registrados",               Icon:IconUsers,    color:"#1d4ed8" },
  { to:"/vehiculos",      label:"Vehículos",       desc:"Inventario de vehículos nuevos y seminuevos",   Icon:IconCar,      color:"#0ea5e9" },
  { to:"/vendedores",     label:"Vendedores",      desc:"Equipo de ventas por sucursal",                 Icon:IconBadge,    color:"#7c3aed" },
  { to:"/cotizaciones",   label:"Cotizaciones",    desc:"Seguimiento de cotizaciones activas",           Icon:IconFileText, color:"#059669" },
  { to:"/ventas",         label:"Ventas",          desc:"Registro de ventas concretadas",                Icon:IconDollar,   color:"#d97706" },
  { to:"/financiamientos",label:"Financiamiento",  desc:"Planes de crédito y pagos",                    Icon:IconBank,     color:"#1d4ed8" },
  { to:"/servicios",      label:"Servicios",       desc:"Mantenimiento y taller",                       Icon:IconTool,     color:"#0ea5e9" },
  { to:"/analytics",      label:"Análisis ML",     desc:"Reportes e inteligencia artificial (5 unidades)",Icon:IconBarChart,color:"#7c3aed" },
];

export default function Dashboard() {
  const nav = useNavigate();
  return (
    <div>
      <div className="page-header">
        <h1>Panel de control</h1>
        <p>Selecciona un módulo para continuar</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:14 }}>
        {modules.map(({ to, label, desc, Icon, color }) => (
          <div key={to} className="card" onClick={() => nav(to)}
            style={{ cursor:"pointer", borderTop:`3px solid ${color}`, transition:"box-shadow .15s, transform .15s" }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow="0 6px 24px rgba(0,0,0,.1)"; e.currentTarget.style.transform="translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow=""; e.currentTarget.style.transform=""; }}
          >
            <div style={{ width:38, height:38, borderRadius:8, background:`${color}18`,
              display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12, color }}>
              <Icon size={18} />
            </div>
            <div style={{ fontWeight:600, fontSize:14, marginBottom:4 }}>{label}</div>
            <div style={{ fontSize:12, color:"#64748b", lineHeight:1.5 }}>{desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
