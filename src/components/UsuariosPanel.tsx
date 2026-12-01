"use client";
import { useEffect, useState } from "react";
import { listarUsuarios, crearUsuario, cambiarRol, eliminarUsuario, type UsuarioRow } from "@/app/personal/usuarios/actions";

const ROL_LABEL: Record<string, string> = { admin: "Administrador", normal: "Usuario normal" };

export default function UsuariosPanel() {
  const [usuarios, setUsuarios] = useState<UsuarioRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  async function refrescar() { setLoading(true); setUsuarios(await listarUsuarios()); setLoading(false); }
  useEffect(() => { refrescar(); }, []);

  async function toggleRol(u: UsuarioRow) {
    const nuevo = u.rol === "admin" ? "normal" : "admin";
    if (!confirm(`¿Cambiar a ${u.usuario} a "${ROL_LABEL[nuevo]}"?`)) return;
    const r = await cambiarRol(u.id, nuevo);
    if (r.ok) refrescar(); else alert(r.error);
  }
  async function borrar(u: UsuarioRow) {
    if (!confirm(`¿Eliminar al usuario "${u.usuario}"? Esta acción no se puede deshacer.`)) return;
    const r = await eliminarUsuario(u.id);
    if (r.ok) refrescar(); else alert(r.error);
  }

  return (
    <section className="section">
      <div className="wrap">
        <div className="staff-bar">
          <div>
            <div className="eyebrow">Administración</div>
            <h2 style={{ fontSize: 34 }}>Usuarios</h2>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a className="btn btn-ghost" href="/personal">← Panel</a>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Nuevo usuario</button>
          </div>
        </div>

        {loading ? <div className="empty">Cargando…</div> : (
          <table className="staff-table">
            <thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Creado</th><th></th></tr></thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td><b>{u.usuario}</b></td>
                  <td>{u.nombre || "—"}</td>
                  <td><span className={`badge ${u.rol === "admin" ? "confirmada" : "solicitada"}`}>{ROL_LABEL[u.rol]}</span></td>
                  <td>{u.creado ? new Date(u.creado).toLocaleDateString("es-GT") : "—"}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="xls-free" onClick={() => toggleRol(u)}>{u.rol === "admin" ? "Quitar admin" : "Hacer admin"}</button>{" "}
                    <button className="xls-free" style={{ color: "#B0413B" }} onClick={() => borrar(u)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && <UsuarioForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); refrescar(); }} />}
    </section>
  );
}

function UsuarioForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [usuario, setUsuario] = useState("");
  const [nombre, setNombre] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState("normal");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function guardar() {
    setErr(""); setSaving(true);
    const r = await crearUsuario({ usuario, nombre, password, rol });
    setSaving(false);
    if (r.ok) onSaved(); else setErr(r.error || "No se pudo crear el usuario.");
  }
  return (
    <div className="modal-bg open" onClick={(e) => { if ((e.target as HTMLElement).className === "modal-bg open") onClose(); }}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-head"><h3>Nuevo usuario</h3><button className="close-x" onClick={onClose}>×</button></div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field"><label>Usuario <span className="req">*</span></label><input value={usuario} onChange={(e) => setUsuario(e.target.value)} placeholder="Ej. Usuario" autoComplete="off" /></div>
            <div className="field"><label>Nombre</label><input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Aury González" /></div>
            <div className="field"><label>Contraseña <span className="req">*</span></label><input type="text" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" autoComplete="new-password" /></div>
            <div className="field"><label>Rol</label>
              <select value={rol} onChange={(e) => setRol(e.target.value)}>
                <option value="normal">Usuario normal</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>
          <p className="form-hint" style={{ borderTop: "none", paddingTop: 0 }}>El administrador puede liberar y editar pedidos e inventario. El usuario normal puede registrar y consultar.</p>
          {err && <p style={{ color: "#B0413B", fontSize: 14, marginTop: 10 }}>{err}</p>}
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={guardar} disabled={saving}>{saving ? "Creando…" : "Crear usuario"}</button>
        </div>
      </div>
    </div>
  );
}
