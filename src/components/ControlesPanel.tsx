"use client";
import { useEffect, useMemo, useState } from "react";
import { EJECUTIVAS, SALONES_CTRL, SERVICIOS, CATALOGO, ARTICULO_NOMBRE, CAT_LABEL, MESES, ANIO_ACTUAL, fechasDelMes, semaforo } from "@/lib/controles";

const ANIOS = [ANIO_ACTUAL - 1, ANIO_ACTUAL, ANIO_ACTUAL + 1, ANIO_ACTUAL + 2];
type Par = { id: string | null; cant: number };
function celdaDiseno(pares: Par[]) {
  const items = pares.filter((p) => p.id);
  if (!items.length) return <span className="c-dash">—</span>;
  return <>{items.map((p, i) => <div key={i} className="d-line">{ARTICULO_NOMBRE[p.id!] ?? p.id} <b>×{p.cant}</b></div>)}</>;
}
import type { Pedido, Disponibilidad, NuevoPedido } from "@/lib/controles-types";
import { listarPedidosRango, disponibilidadFecha, crearPedido, liberarPedido } from "@/app/controles/actions";

const fmtFechaLarga = (s: string) =>
  new Date(s + "T00:00").toLocaleDateString("es-GT", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
const fmtFechaCorta = (s: string) => {
  const d = new Date(s + "T00:00");
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
};
const diaSemana = (s: string) => new Date(s + "T00:00").toLocaleDateString("es-GT", { weekday: "short" });

const CATS_DISENO = ["centro", "mantel", "cubremantel"] as const;
const CATS_PAX = ["silla", "bajaplato", "servilleta"] as const;
const nombre = (id: string | null) => (id ? ARTICULO_NOMBRE[id] ?? id : "—");

export default function ControlesPanel({ email }: { email: string }) {
  const now = new Date();
  const [anio, setAnio] = useState(ANIO_ACTUAL);
  const [mes, setMes] = useState(now.getMonth());
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [formFecha, setFormFecha] = useState<string | null>(null);
  const [tab, setTab] = useState<"pedidos" | "detalle">("pedidos");

  const fechas = useMemo(() => fechasDelMes(anio, mes), [anio, mes]);

  async function refrescar() {
    setLoading(true);
    const data = await listarPedidosRango(fechas[0], fechas[fechas.length - 1]);
    setPedidos(data); setLoading(false);
  }
  useEffect(() => { refrescar(); /* eslint-disable-next-line */ }, [anio, mes]);

  const pedidosPorFecha = useMemo(() => {
    const g: Record<string, Pedido[]> = {};
    pedidos.forEach((p) => { (g[p.fecha] ||= []).push(p); });
    return g;
  }, [pedidos]);

  return (
    <section className="section">
      <div className="wrap wrap-xwide">
        <div className="staff-bar">
          <div>
            <div className="eyebrow">Controles · {email}</div>
            <h2 style={{ fontSize: 34 }}>Control de pedidos de banquetes</h2>
          </div>
          <a className="btn btn-ghost" href="/personal">← Panel</a>
        </div>

        <div className="ctrl-monthbar">
          <label>Mes</label>
          <select value={mes} onChange={(e) => setMes(Number(e.target.value))}>
            {MESES.map((m, i) => <option key={i} value={i}>{m}</option>)}
          </select>
          <label>Año</label>
          <select value={anio} onChange={(e) => setAnio(Number(e.target.value))}>
            {ANIOS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <span className="ctrl-count">{pedidos.length} pedido{pedidos.length === 1 ? "" : "s"} en {MESES[mes]} {anio}</span>
        </div>

        <div className="tabs" style={{ marginTop: 6 }}>
          <button className={`tab ${tab === "pedidos" ? "active" : ""}`} onClick={() => setTab("pedidos")}>Pedidos</button>
          <button className={`tab ${tab === "detalle" ? "active" : ""}`} onClick={() => setTab("detalle")}>Detalle del pedido</button>
        </div>

        {loading ? <div className="empty">Cargando…</div> : tab === "pedidos" ? (
          <PedidosMes fechas={fechas} pedidosPorFecha={pedidosPorFecha} email={email}
            onNuevo={(f) => setFormFecha(f)} onChange={refrescar} />
        ) : (
          <DetalleTab fechas={fechas} />
        )}
      </div>

      {formFecha && (
        <PedidoForm fecha={formFecha} onClose={() => setFormFecha(null)} onSaved={() => { setFormFecha(null); refrescar(); }} />
      )}
    </section>
  );
}

/* ---------------- Tabla del mes completo (estilo Excel) ---------------- */
function PedidosMes({ fechas, pedidosPorFecha, email, onNuevo, onChange }: {
  fechas: string[]; pedidosPorFecha: Record<string, Pedido[]>; email: string;
  onNuevo: (f: string) => void; onChange: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  async function liberar(p: Pedido) {
    if (!confirm(`¿Liberar el pedido "${p.evento || "sin nombre"}"? Devuelve las piezas al inventario del día.`)) return;
    setBusy(p.id);
    const r = await liberarPedido(p.id);
    setBusy(null);
    if (r.ok) onChange(); else alert(r.error);
  }

  return (
    <div className="xls-wrap">
      <table className="xls-table ped-table">
        <colgroup>
          <col style={{ width: "4%" }} /><col style={{ width: "8%" }} /><col style={{ width: "13%" }} />
          <col style={{ width: "9%" }} /><col style={{ width: "6%" }} /><col style={{ width: "4%" }} />
          <col style={{ width: "11%" }} /><col style={{ width: "12%" }} /><col style={{ width: "12%" }} />
          <col style={{ width: "7%" }} /><col style={{ width: "7%" }} /><col style={{ width: "7%" }} /><col style={{ width: "8%" }} />
        </colgroup>
        <thead>
          <tr>
            <th>Fecha</th><th>Ejecutiva</th><th>Evento</th><th>Salón</th><th>Servicio</th><th>PAX</th>
            <th>Centros navideños</th><th>Manteles</th><th>Cubremanteles</th>
            <th>Sillas / fundas</th><th>Baja plato</th><th>Servilletas</th><th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {fechas.map((fecha) => {
            const delDia = pedidosPorFecha[fecha] || [];
            const vacias = Math.max(0, 5 - delDia.length);
            const totalFilas = delDia.length + vacias;
            return (
              <FilasDia key={fecha} fecha={fecha} delDia={delDia} vacias={vacias} totalFilas={totalFilas}
                email={email} busy={busy} onLiberar={liberar} onNuevo={onNuevo} />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function FilasDia({ fecha, delDia, vacias, totalFilas, email, busy, onLiberar, onNuevo }: {
  fecha: string; delDia: Pedido[]; vacias: number; totalFilas: number; email: string;
  busy: string | null; onLiberar: (p: Pedido) => void; onNuevo: (f: string) => void;
}) {
  const celdaFecha = (idx: number) => (
    <td className={`c-fecha ${idx === 0 ? "f-first" : "f-rest"}`}>
      {idx === 0 ? <><b>{Number(fecha.split("-")[2])}</b> <span className="f-dow">{diaSemana(fecha)}</span></> : ""}
    </td>
  );
  return (
    <>
      {delDia.map((p, idx) => (
        <tr key={p.id} className={`xls-lock ${idx === 0 ? "day-start" : ""}`}>
          {celdaFecha(idx)}
          <td>{p.ejecutiva || "—"}</td>
          <td className="c-ev">{p.evento || "—"}</td>
          <td>{p.salon || "—"}</td>
          <td>{p.servicio || "—"}</td>
          <td className="c-num">{p.pax}</td>
          <td>{celdaDiseno([{ id: p.centro1_id, cant: p.centro1_cant }, { id: p.centro2_id, cant: p.centro2_cant }])}</td>
          <td>{celdaDiseno([{ id: p.mantel1_id, cant: p.mantel1_cant }, { id: p.mantel2_id, cant: p.mantel2_cant }])}</td>
          <td>{celdaDiseno([{ id: p.cubre1_id, cant: p.cubre1_cant }, { id: p.cubre2_id, cant: p.cubre2_cant }])}</td>
          <td>{p.silla_id ? <>{nombre(p.silla_id)} <b>×{p.pax}</b></> : <span className="c-dash">—</span>}</td>
          <td>{p.bajaplato_id ? <>{nombre(p.bajaplato_id)} <b>×{p.pax}</b></> : <span className="c-dash">—</span>}</td>
          <td>{p.servilleta_id ? <>{nombre(p.servilleta_id)} <b>×{p.pax}</b></> : <span className="c-dash">—</span>}</td>
          <td className="c-estado">
            <span className="lock-badge" title={`Registrado por ${p.creado_por}`}>🔒</span>
            {p.creado_por === email
              ? <button className="xls-free" onClick={() => onLiberar(p)} disabled={busy === p.id}>{busy === p.id ? "…" : "Liberar"}</button>
              : <span className="xls-owner" title={`Solo ${p.creado_por} puede modificarlo`}>{p.creado_por.split("@")[0]}</span>}
          </td>
        </tr>
      ))}
      {Array.from({ length: vacias }).map((_, i) => {
        const idx = delDia.length + i;
        return (
          <tr key={"v" + i} className={`xls-empty ${idx === 0 ? "day-start" : ""}`} onClick={() => onNuevo(fecha)} title="Registrar un pedido en este espacio">
            {celdaFecha(idx)}
            <td colSpan={11}></td>
            <td className="c-estado"><span className="xls-add">+ registrar</span></td>
          </tr>
        );
      })}
    </>
  );
}

/* ---------------- Detalle del pedido (resumen diario por fecha) ---------------- */
function DetalleTab({ fechas }: { fechas: string[] }) {
  const hoy = new Date().toISOString().split("T")[0];
  const [dia, setDia] = useState(fechas.includes(hoy) ? hoy : fechas[0]);
  const [disp, setDisp] = useState<Disponibilidad[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!fechas.includes(dia)) { setDia(fechas[0]); return; }
    let vivo = true;
    setLoading(true);
    disponibilidadFecha(dia).then((d) => { if (vivo) { setDisp(d); setLoading(false); } });
    return () => { vivo = false; };
  }, [dia, fechas]);

  const rows = useMemo(() => disp.map((d) => ({ ...d, faltante: d.saldo < 0 ? -d.saldo : 0 })), [disp]);

  return (
    <div className="det-box">
      <div className="det-head">
        <h3>Resumen diario de pedidos</h3>
        <span>Hotel Barceló Guatemala City · Departamento Comercial</span>
      </div>
      <div className="det-legend">
        <span className="lg bad">Rojo · agotado o faltante</span>
        <span className="lg warn">Amarillo · quedan de 1 a 5</span>
        <span className="lg ok">Verde · quedan más de 5</span>
        <span className="det-fecha">
          Fecha:&nbsp;
          <select value={dia} onChange={(e) => setDia(e.target.value)}>
            {fechas.map((f) => <option key={f} value={f}>{fmtFechaCorta(f)}</option>)}
          </select>
        </span>
      </div>
      {loading ? <div className="empty">Cargando…</div> : !rows.length ? (
        <div className="empty">Sin datos de inventario. Ejecute <code>controles.sql</code> en Supabase.</div>
      ) : (
        <div className="xls-wrap">
          <table className="xls-table det-table">
            <colgroup>
              <col className="cw1" /><col className="cw2" /><col /><col /><col /><col />
            </colgroup>
            <thead>
              <tr><th>Categoría</th><th>Artículo</th><th className="c-num">Stock base</th><th className="c-num">Solicitado</th><th className="c-num">Saldo</th><th className="c-num">Faltante</th></tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id} className={`det-${semaforo(d.saldo)}`}>
                  <td>{CAT_LABEL[d.categoria] ?? d.categoria}</td>
                  <td className="c-ev">{d.articulo}</td>
                  <td className="c-num">{d.stock_base}</td>
                  <td className="c-num">{d.solicitado}</td>
                  <td className="c-num"><b>{d.saldo}</b></td>
                  <td className="c-num">{d.faltante || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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

function PedidoForm({ fecha, onClose, onSaved }: { fecha: string; onClose: () => void; onSaved: () => void }) {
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
    const pref = catKey === "cubremantel" ? "cubre" : catKey;
    const idK = `${pref}${n}_id` as keyof NuevoPedido;
    const cantK = `${pref}${n}_cant` as keyof NuevoPedido;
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
          <h3>Nuevo pedido · <span style={{ textTransform: "capitalize" }}>{fmtFechaLarga(fecha)}</span></h3>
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
