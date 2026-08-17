import React from "react";

export default function Pagination({ page, total, perPage, onChange }) {
  const totalPages = Math.ceil(total / perPage);
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const visible = pages.filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1);

  const btn = (label, target, disabled = false) => (
    <button
      key={label}
      className="btn btn-ghost btn-sm"
      onClick={() => !disabled && onChange(target)}
      disabled={disabled}
      style={{ minWidth:34, fontWeight: target === page ? 700 : 400,
               background: target === page ? "var(--accent)" : "",
               color: target === page ? "#fff" : "" }}
    >
      {label}
    </button>
  );

  let result = [];
  let prev = null;
  for (const p of visible) {
    if (prev && p - prev > 1) result.push(<span key={`gap-${p}`} style={{padding:"0 4px",color:"var(--text-3)"}}>…</span>);
    result.push(btn(p, p));
    prev = p;
  }

  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 0 4px" }}>
      <span style={{fontSize:12, color:"var(--text-3)"}}>
        {total} registros — página {page} de {totalPages}
      </span>
      <div style={{ display:"flex", gap:4, alignItems:"center" }}>
        {btn("‹", page - 1, page === 1)}
        {result}
        {btn("›", page + 1, page === totalPages)}
      </div>
    </div>
  );
}