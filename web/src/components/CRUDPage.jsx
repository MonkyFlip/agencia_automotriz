import React, { useEffect, useState } from "react";
import { get, post, put, del } from "../api/client";
import { IconEdit, IconTrash, IconPlus } from "./Icons";
import Modal from "./Modal";
import Pagination from "./Pagination";

const PER_PAGE = 10;

export default function CRUDPage({ title, subtitle, endpoint, fields }) {
  const [rows,      setRows]      = useState([]);
  const [form,      setForm]      = useState({});
  const [editId,    setEditId]    = useState(null);
  const [open,      setOpen]      = useState(false);
  const [msg,       setMsg]       = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [page,      setPage]      = useState(1);
  const [search,    setSearch]    = useState("");
  // Cache de opciones dinámicas cargadas desde la API
  const [dynOpts,   setDynOpts]   = useState({});

  const blank = () => Object.fromEntries(fields.map(f => [f.key, ""]));

  const load = () => {
    setLoading(true);
    get(`/${endpoint}`)
      .then(d => { setRows(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  // Cargar opciones dinámicas de campos con `fromApi`
  useEffect(() => {
    load();
    const dynFields = fields.filter(f => f.fromApi);
    dynFields.forEach(f => {
      get(`/${f.fromApi.endpoint}`).then(data => {
        setDynOpts(prev => ({
          ...prev,
          [f.key]: data.map(item => ({
            value: item.id,
            label: f.fromApi.label(item),
          }))
        }));
      });
    });
  }, [endpoint]);

  const openNew  = () => { setForm(blank()); setEditId(null); setMsg(null); setOpen(true); };
  const openEdit = (row) => { setForm({ ...row }); setEditId(row.id); setMsg(null); setOpen(true); };
  const closeModal = () => { setOpen(false); setMsg(null); };

  // Recalcular mensualidad automáticamente si el campo tiene `compute`
  const handleChange = (key, value) => {
    const newForm = { ...form, [key]: value };
    // Buscar campos que se auto-calculan
    fields.forEach(f => {
      if (f.compute) {
        const result = f.compute(newForm);
        if (result !== null && result !== undefined) newForm[f.key] = result;
      }
    });
    setForm(newForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...form };
    fields.forEach(f => {
      if (f.type === "number" || f.fromApi) data[f.key] = Number(data[f.key]);
    });
    try {
      if (editId) { await put(`/${endpoint}/${editId}`, data); setMsg({ type:"ok", text:"Actualizado correctamente." }); }
      else        { await post(`/${endpoint}`, data);          setMsg({ type:"ok", text:"Registro guardado." }); }
      load();
      setTimeout(() => { closeModal(); setPage(1); }, 900);
    } catch(err) {
      setMsg({ type:"err", text: err.response?.data?.detail || "Error al guardar." });
    }
  };

  const handleDel = async (id) => {
    if (!confirm("¿Eliminar este registro?")) return;
    await del(`/${endpoint}/${id}`); load();
  };

  // Filtrar y paginar
  const filtered = rows.filter(row =>
    search === "" ||
    fields.some(f => String(row[f.key] ?? "").toLowerCase().includes(search.toLowerCase()))
  );
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Resolver label de un campo fromApi para mostrar en tabla
  const resolveLabel = (field, value) => {
    if (!field.fromApi) return null;
    const opts = dynOpts[field.key] || [];
    const found = opts.find(o => String(o.value) === String(value));
    return found ? found.label : `#${value}`;
  };

  const badgeStatus = (key, v) => {
    const map = { disponible:"badge-green", vendido:"badge-red", reservado:"badge-yellow",
                  pendiente:"badge-yellow",  aceptada:"badge-green", rechazada:"badge-red",
                  nuevo:"badge-blue",        seminuevo:"badge-gray" };
    if (map[v]) return <span className={`badge ${map[v]}`}>{v}</span>;
    return String(v ?? "-");
  };

  const renderCell = (field, row) => {
    const v = row[field.key];
    if (field.fromApi)            return resolveLabel(field, v);
    if (["estado","tipo"].includes(field.key)) return badgeStatus(field.key, v);
    if (field.currency)           return `$${Number(v).toLocaleString("es-MX", {minimumFractionDigits:2})}`;
    if (field.percent)            return `${(Number(v)*100).toFixed(1)}%`;
    return String(v ?? "-");
  };

  const renderInput = (f) => {
    const value = form[f.key] ?? "";

    // Select dinámico desde API
    if (f.fromApi) {
      const opts = dynOpts[f.key] || [];
      return (
        <select value={value} onChange={e => handleChange(f.key, e.target.value)} required>
          <option value="">Seleccionar {f.label.toLowerCase()}...</option>
          {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    }

    // Select estático
    if (f.options) {
      return (
        <select value={value} onChange={e => handleChange(f.key, e.target.value)} required>
          <option value="">Seleccionar...</option>
          {f.options.map(o => (
            <option key={typeof o === "object" ? o.value : o} value={typeof o === "object" ? o.value : o}>
              {typeof o === "object" ? o.label : o}
            </option>
          ))}
        </select>
      );
    }

    // Campo calculado (readonly)
    if (f.compute) {
      return (
        <input
          type="text"
          value={value !== "" && !isNaN(value) ? Number(value).toLocaleString("es-MX", {minimumFractionDigits:2}) : value}
          readOnly
          style={{ background:"#f8fafc", color:"var(--text-2)", cursor:"default" }}
        />
      );
    }

    return (
      <input
        type={f.type || "text"}
        value={value}
        onChange={e => handleChange(f.key, e.target.value)}
        placeholder={f.placeholder || ""}
        required={!f.optional}
        step={f.step || undefined}
      />
    );
  };

  return (
    <div>
      <div className="page-header">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div style={{ display:"flex", gap:10, marginBottom:16, alignItems:"center" }}>
        <input
          placeholder="Buscar..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          style={{ maxWidth:260, marginBottom:0 }}
        />
        <button className="btn btn-primary" onClick={openNew}>
          <IconPlus size={14}/> Nuevo
        </button>
      </div>

      <div className="card">
        <div className="table-wrap">
          {loading ? (
            <p style={{color:"var(--text-3)", padding:"20px 0"}}>Cargando...</p>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th style={{width:46}}>#</th>
                    {fields.filter(f => !f.hidden).map(f => <th key={f.key}>{f.label}</th>)}
                    <th style={{width:96}}>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map(row => (
                    <tr key={row.id}>
                      <td style={{color:"var(--text-3)", fontWeight:500}}>{row.id}</td>
                      {fields.filter(f => !f.hidden).map(f => (
                        <td key={f.key}>{renderCell(f, row)}</td>
                      ))}
                      <td>
                        <button className="btn btn-ghost btn-sm" style={{marginRight:4}} onClick={() => openEdit(row)}>
                          <IconEdit size={12}/>
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDel(row.id)}>
                          <IconTrash size={12}/>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {paginated.length === 0 && (
                    <tr><td colSpan={fields.filter(f=>!f.hidden).length + 2}>
                      <div className="empty">
                        <p>{search ? `Sin resultados para "${search}"` : "Sin registros aún."}</p>
                      </div>
                    </td></tr>
                  )}
                </tbody>
              </table>
              <Pagination page={page} total={filtered.length} perPage={PER_PAGE} onChange={setPage}/>
            </>
          )}
        </div>
      </div>

      <Modal open={open} onClose={closeModal} title={editId ? `Editar — ${title} #${editId}` : `Nuevo ${title}`}>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            {fields.map(f => (
              <div className="form-group" key={f.key} style={f.fullWidth ? {gridColumn:"1/-1"} : {}}>
                <label>
                  {f.label}
                  {f.compute && <span style={{fontSize:10,color:"var(--text-3)",marginLeft:4,fontWeight:400}}>(calculado)</span>}
                </label>
                {renderInput(f)}
              </div>
            ))}
          </div>
          <div className="form-actions" style={{marginTop:12}}>
            <button className="btn btn-primary" type="submit">{editId ? "Actualizar" : "Guardar"}</button>
            <button className="btn btn-ghost"   type="button" onClick={closeModal}>Cancelar</button>
            {msg && <span className={`form-msg ${msg.type}`}>{msg.text}</span>}
          </div>
        </form>
      </Modal>
    </div>
  );
}