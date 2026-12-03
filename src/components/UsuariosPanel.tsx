"use client";
import { useEffect, useState } from "react";
import { listarUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario, type UsuarioRow } from "@/app/personal/usuarios/actions";
import PasswordInput from "@/components/PasswordInput";
import { getSupabaseBrowser } from "@/lib/supabase/client";

const ROL_LABEL: Record<string, string> = { admin: "Administrador", normal: "Ejecutiva", reporte: "Solo reportes" };
const ROL_BADGE: Record<string, string> = { admin: "confirmada", normal: "solicitada", reporte: "cotizada" };

export default function UsuariosPanel() {
  const [usuarios, setUsuarios] = useState<UsuarioRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState<UsuarioRow | null>(null);

  async function refrescar() {
    setLoading(true);
    try { setUsuarios(await listarUsuarios()); }
    catch { setUsuarios([]); }
    finally { setLoading(false); }
  }
  useEffect(() => { refrescar(); }, []);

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
                  <td><span className={`badge ${ROL_BADGE[u.rol] || "solicitada"}`}>{ROL_LABEL[u.rol] || u.rol}</span></td>
                  <td>{u.creado ? new Date(u.creado).toLocaleDateString("es-GT") : "—"}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <button className="xls-free" onClick={() => setEditando(u)}>Editar</button>{" "}
                    <button className="xls-free" style={{ color: "#B0413B" }} onClick={() => borrar(u)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showForm && <UsuarioForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); refrescar(); }} />}
      {editando && <UsuarioForm usuario={editando} onClose={() => setEditando(null)} onSaved={() => { setEditando(null); refrescar(); }} />}
    </section>
  );
}

function UsuarioForm({ usuario: edit, onClose, onSaved }: { usuario?: UsuarioRow; onClose: () => void; onSaved: () => void }) {
  const editMode = !!edit;
  const [usuario, setUsuario] = useState(edit?.usuario || "");
  const [nombre, setNombre] = useState(edit?.nombre || "");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState<string>(edit?.rol || "normal");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function guardar() {
    setErr(""); setSaving(true);
    const r = editMode
      ? await actualizarUsuario(edit!.id, { usuario, nombre, rol, password: password || undefined })
      : await crearUsuario({ usuario, nombre, password, rol });
    if (r.ok && (r as any).esPropio) {
      // Editaste tu propia cuenta: Supabase invalida la sesión. Hay que volver a entrar.
      alert("Tu usuario se actualizó. Por seguridad, inicia sesión de nuevo.");
      await getSupabaseBrowser().auth.signOut().catch(() => {});
      window.location.href = "/personal/login";
      return;
    }
    setSaving(false);
    if (r.ok) onSaved(); else setErr(r.error || "No se pudo guardar el usuario.");
  }
  return (
    <div className="modal-bg open" onClick={(e) => { if ((e.target as HTMLElement).className === "modal-bg open") onClose(); }}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-head"><h3>{editMode ? "Editar usuario" : "Nuevo usuario"}</h3><button className="close-x" onClick={onClose}>×</button></div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field"><label>Usuario <span className="req">*</span></label><input value={usuario} onChange={(e) => setUsuario(e.target.value)} placeholder="Ej. Usuario" autoComplete="off" /></div>
            <div className="field"><label>Nombre</label><input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Aury González" /></div>
            <div className="field"><label>Contraseña {editMode ? "" : <span className="req">*</span>}</label><PasswordInput value={password} onChange={setPassword} placeholder={editMode ? "Dejar en blanco para no cambiar" : "Mínimo 6 caracteres"} autoComplete="new-password" /></div>
            <div className="field"><label>Rol</label>
              <select value={rol} onChange={(e) => setRol(e.target.value)}>
                <option value="normal">Ejecutiva (usuario normal)</option>
                <option value="reporte">Solo reportes</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
          </div>
          <p className="form-hint" style={{ borderTop: "none", paddingTop: 0 }}>
            <b>Administrador:</b> controla todo (pedidos, inventario, usuarios, cotizaciones y reportes).<br />
            <b>Ejecutiva:</b> registra y consulta pedidos; edita y libera los suyos.<br />
            <b>Solo reportes:</b> al entrar ve únicamente la pantalla de reportes y puede generarlos.
          </p>
          {err && <p style={{ color: "#B0413B", fontSize: 14, marginTop: 10 }}>{err}</p>}
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={guardar} disabled={saving}>{saving ? "Guardando…" : editMode ? "Guardar cambios" : "Crear usuario"}</button>
        </div>
      </div>
    </div>
  );
}
