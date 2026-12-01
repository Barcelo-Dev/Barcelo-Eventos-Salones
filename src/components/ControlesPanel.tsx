"use client";
import { useEffect, useMemo, useState } from "react";
import { EJECUTIVAS, SALONES_CTRL, SERVICIOS, CATALOGO, ARTICULO_NOMBRE, CAT_LABEL, FECHAS, MES_LABEL, semaforo } from "@/lib/controles";
import type { Pedido, Disponibilidad, NuevoPedido } from "@/lib/controles-types";
import { listarPedidos, disponibilidadFecha, crearPedido, liberarPedido } from "@/app/controles/actions";

const fmtFecha = (s: string) =>
  new Date(s + "T00:00").toLocaleDateString("es-GT", { weekday: "short", day: "2-digit", month: "short" });
const hoy = new Date().toISOString().split("T")[0];
const fechaInicial = FECHAS.includes(hoy) ? hoy : FECHAS[0];

const CATS_DISENO = ["centro", "mantel", "cubremantel"] as const;
const CATS_PAX = ["silla", "bajaplato", "servilleta"] as const;

export default function ControlesPanel({ email }: { email: string }) {
  const [fecha, setFecha] = useState(fechaInicial);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [disp, setDisp] = useState<Disponibilidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [tab, setTab] = useState<"pedidos" | "inventario">("pedidos");

  async function refrescar(f = fecha) {
    setLoading(true);
    const [p, d] = await Promise.all([listarPedidos(f), disponibilidadFecha(f)]);
    setPedidos(p); setDisp(d); setLoading(false);
  }
  useEffect(() => { refrescar(fecha); /* eslint-disable-next-line */ }, [fecha]);

  const espaciosUsados = pedidos.length;

  return (
    <section className="section">
      <div className="wrap">
        <div className="staff-bar">
          <div>
            <div className="eyebrow">Controles · {MES_LABEL} · {email}</div>
            <h2 style={{ fontSize: 34 }}>Control de pedidos de banquetes</h2>
          </div>
          <a className="btn btn-ghost" href="/personal">← Panel</a>
        </div>

        {/* Selector de fecha */}
        <div className="ctrl-dates">
          {FECHAS.map((f) => {
            const n = f.split("-")[2];
            return (
              <button key={f} className={`ctrl-date ${f === fecha ? "active" : ""}`} onClick={() => setFecha(f)}>{Number(n)}</button>
            );
          })}
        </div>
        <div className="ctrl-datehead">
          <h3 style={{ textTransform: "capitalize" }}>{fmtFecha(fecha)}</h3>
          <span className="ctrl-count">{espaciosUsados} pedido{espaciosUsados === 1 ? "" : "s"} registrado{espaciosUsados === 1 ? "" : "s"}</span>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Nuevo pedido</button>
        </div>

        <div className="tabs" style={{ marginTop: 18 }}>
          <button className={`tab ${tab === "pedidos" ? "active" : ""}`} onClick={() => setTab("pedidos")}>Pedidos del día</button>
          <button className={`tab ${tab === "inventario" ? "active" : ""}`} onClick={() => setTab("inventario")}>Inventario / semáforo</button>
        </div>

        {loading ? <div className="empty">Cargando…</div> : tab === "pedidos" ? (
          <PedidosTabla pedidos={pedidos} email={email} onChange={() => refrescar()} />
        ) : (
          <InventarioTabla disp={disp} />
        )}
      </div>

      {showForm && (
        <PedidoForm fecha={fecha} email={email} onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); refrescar(); }} />
      )}
    </section>
  );
}

/* ---------------- Tabla de pedidos del día ---------------- */
function PedidosTabla({ pedidos, email, onChange }: { pedidos: Pedido[]; email: string; onChange: () => void }) {
  if (!pedidos.length) return <div className="empty">No hay pedidos para esta fecha. Use “+ Nuevo pedido” para registrar el primero.</div>;
  return (
    <div className="ctrl-cards">
      {pedidos.map((p) => <PedidoCard key={p.id} p={p} email={email} onChange={onChange} />)}
    </div>
  );
}

function PedidoCard({ p, email, onChange }: { p: Pedido; email: string; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const esPropio = p.creado_por === email;
  const disenos: { cat: string; id: string | null; cant: number }[] = [
    { cat: "centro", id: p.centro1_id, cant: p.centro1_cant }, { cat: "centro", id: p.centro2_id, cant: p.centro2_cant },
    { cat: "mantel", id: p.mantel1_id, cant: p.mantel1_cant }, { cat: "mantel", id: p.mantel2_id, cant: p.mantel2_cant },
    { cat: "cubremantel", id: p.cubre1_id, cant: p.cubre1_cant }, { cat: "cubremantel", id: p.cubre2_id, cant: p.cubre2_cant },
  ].filter((x) => x.id);
  const porPax = [
    { cat: "silla", id: p.silla_id }, { cat: "bajaplato", id: p.bajaplato_id }, { cat: "servilleta", id: p.servilleta_id },
  ].filter((x) => x.id);

  async function liberar() {
    if (!confirm(`¿Liberar el pedido de ${p.evento || "este evento"}? Se devolverán las piezas al inventario del día.`)) return;
    setBusy(true);
    const r = await liberarPedido(p.id);
    setBusy(false);
    if (r.ok) onChange(); else alert(r.error);
  }

  return (
    <div className="ctrl-card">
      <div className="ctrl-card-head">
        <div>
          <b>{p.evento || "Evento sin nombre"}</b>
          <span className="ctrl-sub">{p.salon || "—"} · {p.servicio || "—"} · {p.pax} pax</span>
        </div>
        <span className="lock-badge" title={`Registrado por ${p.creado_por}`}>🔒 Bloqueado</span>
      </div>
      <div className="ctrl-card-body">
        <div className="ctrl-meta"><span>Ejecutiva</span>{p.ejecutiva || "—"}</div>
        {disenos.map((d, i) => (
          <div className="ctrl-item" key={i}><span>{CAT_LABEL[d.cat]}</span>{ARTICULO_NOMBRE[d.id!] ?? d.id} <b>×{d.cant}</b></div>
        ))}
        {porPax.map((d, i) => (
          <div className="ctrl-item" key={"px" + i}><span>{CAT_LABEL[d.cat]}</span>{ARTICULO_NOMBRE[d.id!] ?? d.id} <b>×{p.pax}</b></div>
        ))}
      </div>
      <div className="ctrl-card-foot">
        <small>Por {p.creado_por}</small>
        {esPropio
          ? <button className="btn btn-brass btn-sm" onClick={liberar} disabled={busy}>{busy ? "…" : "Liberar"}</button>
          : <small className="locked-note">Solo {p.creado_por} puede modificarlo</small>}
      </div>
    </div>
  );
}

/* ---------------- Tabla de inventario (semáforo) ---------------- */
function InventarioTabla({ disp }: { disp: Disponibilidad[] }) {
  const porCat = useMemo(() => {
    const g: Record<string, Disponibilidad[]> = {};
    disp.forEach((d) => { (g[d.categoria] ||= []).push(d); });
    return g;
  }, [disp]);
  if (!disp.length) return <div className="empty">Sin datos de inventario. Ejecute <code>controles.sql</code> en Supabase.</div>;
  return (
    <div>
      {Object.entries(porCat).map(([cat, items]) => (
        <div key={cat} style={{ marginBottom: 26 }}>
          <h4 className="ctrl-cat">{CAT_LABEL[cat] ?? cat}</h4>
          <div className="inv-grid">
            {items.map((d) => {
              const s = semaforo(d.saldo);
              return (
                <div className={`inv-chip ${s}`} key={d.id}>
                  <span className="inv-art">{d.articulo}</span>
                  <span className="inv-num"><b>{d.saldo}</b> / {d.stock_base}</span>
                  {d.solicitado > 0 && <span className="inv-sol">{d.solicitado} comprometidos</span>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Formulario de nuevo pedido ---------------- */
const emptyForm = (fecha: string): NuevoPedido => ({
  fecha, ejecutiva: "", evento: "", salon: "", servicio: "Cena", pax: 0,
  centro1_id: "", centro1_cant: 0, centro2_id: "", centro2_cant: 0,
  mantel1_id: "", mantel1_cant: 0, mantel2_id: "", mantel2_cant: 0,
  cubre1_id: "", cubre1_cant: 0, cubre2_id: "", cubre2_cant: 0,
  silla_id: "", bajaplato_id: "", servilleta_id: "",
});

function PedidoForm({ fecha, email, onClose, onSaved }: { fecha: string; email: string; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<NuevoPedido>(emptyForm(fecha));
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof NuevoPedido, v: string | number) => setF((s) => ({ ...s, [k]: v }));

  async function guardar() {
    setErr("");
    if (!f.evento.trim()) { setErr("Ingrese el nombre del evento."); return; }
    if (!f.salon) { setErr("Seleccione el salón."); return; }
    if (!(f.pax >= 1)) { setErr("Ingrese los pax (al menos 1)."); return; }
    setSaving(true);
    const r = await crearPedido(f);
    setSaving(false);
    if (r.ok) onSaved(); else setErr(r.error || "No se pudo registrar el pedido.");
  }

  const selDiseno = (catKey: typeof CATS_DISENO[number], n: 1 | 2) => {
    const idK = `${catKey === "cubremantel" ? "cubre" : catKey}${n}_id` as keyof NuevoPedido;
    const cantK = `${catKey === "cubremantel" ? "cubre" : catKey}${n}_cant` as keyof NuevoPedido;
    return (
      <div className="row-diseno" key={`${catKey}${n}`}>
        <select value={f[idK] as string} onChange={(e) => set(idK, e.target.value)}>
          <option value="">{CAT_LABEL[catKey]} {n} —</option>
          {CATALOGO[catKey].map((a) => <option key={a.id} value={a.id}>{a.articulo}</option>)}
        </select>
        <input type="number" min={0} placeholder="Cant." value={(f[cantK] as number) || ""} onChange={(e) => set(cantK, Number(e.target.value) || 0)} />
      </div>
    );
  };

  return (
    <div className="modal-bg open" onClick={(e) => { if ((e.target as HTMLElement).className === "modal-bg open") onClose(); }}>
      <div className="modal">
        <div className="modal-head">
          <h3>Nuevo pedido · <span style={{ textTransform: "capitalize" }}>{fmtFecha(fecha)}</span></h3>
          <button className="close-x" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field"><label>Evento <span className="req">*</span></label><input value={f.evento} onChange={(e) => set("evento", e.target.value)} placeholder="Ej. Boda González" /></div>
            <div className="field"><label>Ejecutiva</label>
              <select value={f.ejecutiva} onChange={(e) => set("ejecutiva", e.target.value)}>
                <option value="">Seleccione…</option>{EJECUTIVAS.map((x) => <option key={x}>{x}</option>)}
              </select>
            </div>
            <div className="field"><label>Salón <span className="req">*</span></label>
              <select value={f.salon} onChange={(e) => set("salon", e.target.value)}>
                <option value="">Seleccione…</option>{SALONES_CTRL.map((x) => <option key={x}>{x}</option>)}
              </select>
            </div>
            <div className="field"><label>Servicio</label>
              <select value={f.servicio} onChange={(e) => set("servicio", e.target.value)}>{SERVICIOS.map((x) => <option key={x}>{x}</option>)}</select>
            </div>
            <div className="field"><label>PAX <span className="req">*</span></label><input type="number" min={1} value={f.pax || ""} onChange={(e) => set("pax", Number(e.target.value) || 0)} placeholder="Ej. 120" /></div>
          </div>

          <p className="form-hint">Sillas/fundas, baja platos y servilletas se calculan a 1 por PAX ({f.pax || 0}).</p>
          <div className="form-grid">
            {CATS_PAX.map((cat) => {
              const idK = `${cat}_id` as keyof NuevoPedido;
              return (
                <div className="field" key={cat}><label>{CAT_LABEL[cat]}</label>
                  <select value={f[idK] as string} onChange={(e) => set(idK, e.target.value)}>
                    <option value="">—</option>{CATALOGO[cat].map((a) => <option key={a.id} value={a.id}>{a.articulo}</option>)}
                  </select>
                </div>
              );
            })}
          </div>

          <p className="form-hint">Diseños (hasta 2 por categoría) y cantidad contratada:</p>
          {CATS_DISENO.map((cat) => (
            <div className="diseno-cat" key={cat}>
              <span className="diseno-lab">{CAT_LABEL[cat]}</span>
              <div className="diseno-rows">{selDiseno(cat, 1)}{selDiseno(cat, 2)}</div>
            </div>
          ))}

          {err && <p style={{ color: "#B0413B", fontSize: 14, marginTop: 14, whiteSpace: "pre-line" }}>{err}</p>}
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={guardar} disabled={saving}>{saving ? "Registrando…" : "Registrar y bloquear"}</button>
        </div>
      </div>
    </div>
  );
}
