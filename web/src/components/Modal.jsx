import React, { useEffect } from "react";
import { IconX } from "./Icons";

export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position:"fixed", inset:0, background:"rgba(0,0,0,.45)",
        display:"flex", alignItems:"center", justifyContent:"center",
        zIndex:1000, padding:24
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background:"#fff", borderRadius:12, width:"100%", maxWidth:680,
          maxHeight:"90vh", overflow:"auto",
          boxShadow:"0 20px 60px rgba(0,0,0,.2)"
        }}
      >
        <div style={{
          display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"18px 24px", borderBottom:"1px solid var(--border)", position:"sticky", top:0, background:"#fff", zIndex:1
        }}>
          <span style={{fontWeight:600, fontSize:15}}>{title}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><IconX size={14}/></button>
        </div>
        <div style={{padding:24}}>{children}</div>
      </div>
    </div>
  );
}