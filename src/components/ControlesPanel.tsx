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
import { listarPedidos, listarPedidosRango, disponibilidadFecha, crearPedido, actualizarPedido, liberarPedido, actualizarExistencia } from "@/app/controles/actions";
import { getSupabaseBrowser } from "@/lib/supabase/client";

// Horas en formato 24h (HH:MM)
const hhmm = (t: string | null | undefined) => (t || "").slice(0, 5);
const toMin = (t: string | null | undefined) => { const [h, m] = hhmm(t).split(":").map(Number); return (h || 0) * 60 + (m || 0); };
const fromMin = (min: number) => { const x = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
const durEntre = (ini: string, fin: string) => { let d = toMin(fin) - toMin(ini); if (d <= 0) d += 1440; return d; };

// Campo de hora con máscara HH:MM (24h), independiente del idioma del navegador
function HoraInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  function handle(e: React.ChangeEvent<HTMLInputElement>) {
    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
    onChange(d.length >= 3 ? `${d.slice(0, 2)}:${d.slice(2)}` : d);
  }
  function blur() {
    const [h, m] = value.split(":");
    const H = Math.min(23, Math.max(0, parseInt(h || "0") || 0));
    const M = Math.min(59, Math.max(0, parseInt(m || "0") || 0));
    onChange(`${String(H).padStart(2, "0")}:${String(M).padStart(2, "0")}`);
  }
  return <input type="text" inputMode="numeric" maxLength={5} value={value} onChange={handle} onBlur={blur} placeholder="HH:MM" />;
}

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
const fechaLocal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Lista consolidada de artículos (con cantidades) que lleva un pedido
function itemsDePedido(p: Pedido) {
  const arr: { cat: string; nombre: string; cant: number }[] = [];
  const add = (cat: string, id: string | null, cant: number) => { if (id && cant > 0) arr.push({ cat: CAT_LABEL[cat], nombre: nombre(id), cant }); };
  add("centro", p.centro1_id, p.centro1_cant); add("centro", p.centro2_id, p.centro2_cant);
  add("mantel", p.mantel1_id, p.mantel1_cant); add("mantel", p.mantel2_id, p.mantel2_cant);
  add("cubremantel", p.cubre1_id, p.cubre1_cant); add("cubremantel", p.cubre2_id, p.cubre2_cant);
  add("silla", p.silla_id, p.pax); add("bajaplato", p.bajaplato_id, p.pax); add("servilleta", p.servilleta_id, p.pax);
  return arr;
}
// Total de piezas de un pedido
const piezasDePedido = (p: Pedido) => itemsDePedido(p).reduce((a, it) => a + it.cant, 0);
// Mapa id -> categoría (etiqueta)
const ARTICULO_CAT: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  (Object.keys(CATALOGO) as (keyof typeof CATALOGO)[]).forEach((c) => CATALOGO[c].forEach((a) => { m[a.id] = CAT_LABEL[c as string]; }));
  return m;
})();
// Sumatoria de artículos (id -> cantidad) sobre un conjunto de pedidos
function articulosAgregados(ped: Pedido[]) {
  const map: Record<string, number> = {};
  const add = (id: string | null, c: number) => { if (id && c > 0) map[id] = (map[id] || 0) + c; };
  ped.forEach((p) => {
    add(p.centro1_id, p.centro1_cant); add(p.centro2_id, p.centro2_cant);
    add(p.mantel1_id, p.mantel1_cant); add(p.mantel2_id, p.mantel2_cant);
    add(p.cubre1_id, p.cubre1_cant); add(p.cubre2_id, p.cubre2_cant);
    add(p.silla_id, p.pax); add(p.bajaplato_id, p.pax); add(p.servilleta_id, p.pax);
  });
  return Object.entries(map).map(([id, cant]) => ({ cat: ARTICULO_CAT[id] || "—", nombre: nombre(id), cant }))
    .sort((a, b) => a.cat.localeCompare(b.cat) || a.nombre.localeCompare(b.nombre));
}

/* ---------------- Barra de búsqueda + filtros por columna (reutilizable) ---------------- */
function IconBuscar() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" />
    </svg>
  );
}
function TablaToolbar({ q, setQ, placeholder, flush, hayFiltros, onLimpiar, children }: {
  q: string; setQ: (v: string) => void; placeholder: string; flush?: boolean;
  hayFiltros: boolean; onLimpiar: () => void; children: React.ReactNode;
}) {
  return (
    <div className={`tbl-toolbar ${flush ? "tbl-flush" : ""}`}>
      <div className="tbl-search">
        <IconBuscar />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} />
      </div>
      {children}
      {hayFiltros && <button className="tbl-clear" onClick={onLimpiar}>Limpiar filtros</button>}
    </div>
  );
}
function FiltroSelect({ value, onChange, children }: { value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <div className="tbl-filter">
      <select className={value ? "on" : ""} value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
    </div>
  );
}

export default function ControlesPanel({ email, rol }: { email: string; rol?: string }) {
  const esAdmin = rol === "admin";
  const now = new Date();
  const hoyISO = now.toISOString().split("T")[0];
  const [anio, setAnio] = useState(ANIO_ACTUAL);
  const [mes, setMes] = useState(now.getMonth());
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [formFecha, setFormFecha] = useState<string | null>(null);
  const [editando, setEditando] = useState<Pedido | null>(null);
  const [showReporte, setShowReporte] = useState(false);
  const [tab, setTab] = useState<"pedidos" | "detalle">("pedidos");

  const fechas = useMemo(() => fechasDelMes(anio, mes), [anio, mes]);
  const fechaInicialForm = fechas.includes(hoyISO) ? hoyISO : fechas[0];
  const [detalleDia, setDetalleDia] = useState(fechas.includes(hoyISO) ? hoyISO : fechas[0]);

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
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button className="btn btn-brass btn-sm" onClick={() => setShowReporte(true)}>Generar reporte</button>
            <button className="btn btn-primary btn-sm" onClick={() => setFormFecha(fechaInicialForm)}>+ Nuevo pedido</button>
          </div>
        </div>

        <div className="tabs" style={{ marginTop: 6 }}>
          <button className={`tab ${tab === "pedidos" ? "active" : ""}`} onClick={() => setTab("pedidos")}>Pedidos</button>
          <button className={`tab ${tab === "detalle" ? "active" : ""}`} onClick={() => setTab("detalle")}>Detalle del pedido</button>
        </div>

        {loading ? <div className="empty">Cargando…</div> : tab === "pedidos" ? (
          <PedidosMes fechas={fechas} pedidosPorFecha={pedidosPorFecha} esAdmin={esAdmin} email={email} onEditar={(p) => setEditando(p)} onChange={refrescar} />
        ) : (
          <DetalleTab fechas={fechas} esAdmin={esAdmin} dia={detalleDia} setDia={setDetalleDia} />
        )}
      </div>

      {formFecha && (
        <PedidoForm fecha={formFecha} onClose={() => setFormFecha(null)} onSaved={() => { setFormFecha(null); refrescar(); }} />
      )}
      {editando && (
        <PedidoForm fecha={editando.fecha} pedido={editando} onClose={() => setEditando(null)} onSaved={() => { setEditando(null); refrescar(); }} />
      )}
      {showReporte && <ReporteModal anio={anio} mes={mes} tipoInicial={tab === "detalle" ? "resumen-dia" : "eventos"} diaInicial={tab === "detalle" ? detalleDia : undefined} onClose={() => setShowReporte(false)} />}
    </section>
  );
}

/* ---------------- Bloque de un evento en el reporte ---------------- */
function EventoReporte({ p }: { p: Pedido }) {
  const items = itemsDePedido(p);
  const fin = fromMin(toMin(p.hora_inicio) + (p.duracion_min || 0));
  return (
    <div className="rep-event" data-rep-block>
      <div className="rep-event-head">
        <h3>{p.evento || "Evento sin nombre"}</h3>
        <span className="rep-horario">{p.hora_inicio ? `${hhmm(p.hora_inicio)} – ${fin}` : "—"}</span>
      </div>
      <div className="rep-meta">
        <div><span>Salón</span>{p.salon || "—"}</div>
        <div><span>Servicio</span>{p.servicio || "—"}</div>
        <div><span>Personas</span>{p.pax} pax</div>
        <div><span>Ejecutiva</span>{p.ejecutiva || "—"}</div>
      </div>
      <div className="rep-items-t">Mobiliario y mantelería a preparar</div>
      {items.length === 0 ? <p className="rep-sinitems">Sin artículos registrados.</p> : (
        <table className="rep-items">
          <thead><tr><th>Categoría</th><th>Artículo</th><th className="r">Cantidad</th></tr></thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i}><td>{it.cat}</td><td>{it.nombre}</td><td className="r">{it.cant}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ---------------- Reporte (eventos / resúmenes) ---------------- */
type TipoReporte = "eventos" | "resumen-dia" | "resumen-mes" | "resumen-evento";
function ReporteContenido({ anio, mes, tipoInicial = "eventos", diaInicial }: {
  anio: number; mes: number; tipoInicial?: TipoReporte; diaInicial?: string;
}) {
  const manana = useMemo(() => { const d = new Date(); d.setDate(d.getDate() + 1); return fechaLocal(d); }, []);
  const fechasMes = useMemo(() => fechasDelMes(anio, mes), [anio, mes]);
  const [tipo, setTipo] = useState<TipoReporte>(tipoInicial);
  const [alcance, setAlcance] = useState<"manana" | "dia" | "mes">("manana"); // solo para "eventos"
  const [dia, setDia] = useState(diaInicial || manana);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [exportando, setExportando] = useState(false);

  // ¿El reporte actual es por día (usa el selector de fecha)?
  const usaDia = tipo === "resumen-dia" || (tipo === "eventos" && alcance === "dia");
  // ¿El reporte actual es por mes?
  const porMes = tipo === "resumen-mes" || tipo === "resumen-evento" || (tipo === "eventos" && alcance === "mes");

  useEffect(() => {
    let vivo = true; setLoading(true);
    let pr: Promise<Pedido[]>;
    if (tipo === "eventos" && alcance === "manana") pr = listarPedidos(manana);
    else if (usaDia) pr = listarPedidos(dia);
    else pr = listarPedidosRango(fechasMes[0], fechasMes[fechasMes.length - 1]);
    pr.then((p) => { if (vivo) { setPedidos(p); setLoading(false); } });
    return () => { vivo = false; };
  }, [tipo, alcance, dia, manana, fechasMes, usaDia]);

  async function exportarPDF() {
    setExportando(true);
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
      const pdf = new jsPDF("p", "pt", "letter"); // tamaño carta, texto real
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const M = 40;                       // margen
      const CW = pageW - M * 2;           // ancho de contenido
      const FOOT = 26;                    // espacio para el pie
      let y = M;
      const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
      const espacio = (need: number) => { if (y + need > pageH - M - FOOT) { pdf.addPage(); y = M; } };

      // Encabezado (banda oscura con texto) — solo en la 1.ª página
      pdf.setFillColor(61, 71, 76); pdf.rect(M, y, CW, 60, "F");
      pdf.setTextColor(255, 255, 255); pdf.setFont("helvetica", "bold"); pdf.setFontSize(15);
      pdf.text("Barceló Guatemala City", M + 16, y + 26);
      pdf.setFont("helvetica", "normal"); pdf.setFontSize(7.5); pdf.setTextColor(205, 214, 218);
      pdf.text(encabezado.eyebrow.toUpperCase(), M + 16, y + 40);
      pdf.setTextColor(255, 255, 255); pdf.setFont("helvetica", "bold"); pdf.setFontSize(12);
      pdf.text(cap(encabezado.titulo), M + 16, y + 52);
      y += 60 + 16;

      const drawDaySep = (f: string) => {
        espacio(24 + 110);
        pdf.setFillColor(229, 238, 241); pdf.rect(M, y, CW, 22, "F");
        pdf.setTextColor(28, 79, 112); pdf.setFont("helvetica", "bold"); pdf.setFontSize(10);
        pdf.text(cap(fmtFechaLarga(f)), M + 12, y + 15);
        y += 22 + 10;
      };

      const drawEvento = (p: Pedido) => {
        espacio(110);
        // título + horario
        pdf.setTextColor(51, 59, 63); pdf.setFont("helvetica", "bold"); pdf.setFontSize(13);
        pdf.text(p.evento || "Evento sin nombre", M, y + 2);
        if (p.hora_inicio) {
          pdf.setTextColor(21, 127, 159); pdf.setFontSize(11);
          pdf.text(`${hhmm(p.hora_inicio)} - ${fromMin(toMin(p.hora_inicio) + (p.duracion_min || 0))}`, M + CW, y + 2, { align: "right" });
        }
        y += 8;
        pdf.setDrawColor(21, 127, 159); pdf.setLineWidth(1.4); pdf.line(M, y, M + CW, y);
        y += 14;
        // meta (4 columnas)
        const meta: [string, string][] = [["SALÓN", p.salon || "—"], ["SERVICIO", p.servicio || "—"], ["PERSONAS", `${p.pax} pax`], ["EJECUTIVA", p.ejecutiva || "—"]];
        const cw = CW / 4;
        meta.forEach((m, i) => {
          const x = M + cw * i;
          pdf.setFont("helvetica", "bold"); pdf.setFontSize(7); pdf.setTextColor(107, 118, 123); pdf.text(m[0], x, y);
          pdf.setFont("helvetica", "normal"); pdf.setFontSize(10); pdf.setTextColor(51, 59, 63); pdf.text(m[1], x, y + 13);
        });
        y += 28;
        pdf.setFont("helvetica", "bold"); pdf.setFontSize(7.5); pdf.setTextColor(107, 118, 123);
        pdf.text("MOBILIARIO Y MANTELERÍA A PREPARAR", M, y);
        y += 6;
        const items = itemsDePedido(p);
        if (items.length === 0) {
          pdf.setFont("helvetica", "italic"); pdf.setFontSize(9); pdf.setTextColor(107, 118, 123);
          pdf.text("Sin artículos registrados.", M, y + 12); y += 24;
        } else {
          autoTable(pdf, {
            startY: y, margin: { left: M, right: M },
            head: [["Categoría", "Artículo", "Cantidad"]],
            body: items.map((it) => [it.cat, it.nombre, String(it.cant)]),
            theme: "grid",
            styles: { font: "helvetica", fontSize: 9, cellPadding: 4, textColor: [51, 59, 63], lineColor: [221, 228, 230], lineWidth: 0.5 },
            headStyles: { fillColor: [229, 238, 241], textColor: [28, 79, 112], fontStyle: "bold", fontSize: 7.5 },
            columnStyles: { 0: { cellWidth: 120 }, 2: { cellWidth: 70, halign: "right", fontStyle: "bold" } },
          });
          y = (pdf as any).lastAutoTable.finalY + 16;
        }
      };

      const vacio = (txt: string) => { pdf.setFont("helvetica", "normal"); pdf.setFontSize(11); pdf.setTextColor(107, 118, 123); pdf.text(txt, pageW / 2, y + 30, { align: "center" }); y += 50; };

      if (tipo === "eventos" || tipo === "resumen-evento") {
        if (porMes) {
          if (diasConEventos.length === 0) vacio(`No hay eventos registrados en ${MESES[mes]} ${anio}.`);
          else diasConEventos.forEach((f) => { drawDaySep(f); porFecha[f].forEach(drawEvento); });
        } else {
          if (pedidos.length === 0) vacio("No hay eventos para esta fecha.");
          else pedidos.forEach(drawEvento);
        }
      } else {
        // Resumen por día / por mes (sumatoria)
        pdf.setFont("helvetica", "bold"); pdf.setFontSize(11); pdf.setTextColor(21, 127, 159);
        pdf.text(`${pedidos.length} evento${pedidos.length === 1 ? "" : "s"}  ·  ${totalPax} personas en total`, M, y + 4); y += 18;
        if (pedidos.length === 0) vacio("No hay pedidos en este período.");
        else {
          autoTable(pdf, {
            startY: y, margin: { left: M, right: M },
            head: [["Categoría", "Artículo", "Cantidad total"]],
            body: agregados.map((it) => [it.cat, it.nombre, String(it.cant)]),
            theme: "grid",
            styles: { font: "helvetica", fontSize: 10, cellPadding: 5, textColor: [51, 59, 63], lineColor: [221, 228, 230], lineWidth: 0.5 },
            headStyles: { fillColor: [21, 127, 159], textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
            columnStyles: { 0: { cellWidth: 150 }, 2: { cellWidth: 100, halign: "right", fontStyle: "bold" } },
          });
        }
      }

      // Pie en cada página
      const n = pdf.getNumberOfPages();
      for (let i = 1; i <= n; i++) {
        pdf.setPage(i);
        pdf.setFont("helvetica", "normal"); pdf.setFontSize(7.5); pdf.setTextColor(107, 118, 123);
        pdf.text(`Barceló Eventos & Salones · Generado ${generado}`, M, pageH - 18);
        pdf.text(`Página ${i} de ${n}`, pageW - M, pageH - 18, { align: "right" });
      }

      const suf = usaDia ? dia : `${MESES[mes].toLowerCase()}-${anio}`;
      pdf.save(`reporte-${tipo}-${suf}.pdf`);
    } catch (e: any) {
      alert("No se pudo generar el PDF: " + (e?.message || "error"));
    } finally {
      setExportando(false);
    }
  }

  const generado = new Date().toLocaleString("es-GT", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

  // Agrupar por fecha (para eventos del mes)
  const porFecha: Record<string, Pedido[]> = {};
  pedidos.forEach((p) => { (porFecha[p.fecha] ||= []).push(p); });
  const diasConEventos = fechasMes.filter((f) => (porFecha[f] || []).length > 0);

  // Datos de resúmenes
  const agregados = (tipo === "resumen-dia" || tipo === "resumen-mes") ? articulosAgregados(pedidos) : [];
  const totalPax = pedidos.reduce((a, p) => a + (p.pax || 0), 0);

  // Encabezado
  const encabezado = (() => {
    if (tipo === "eventos") return { eyebrow: alcance === "mes" ? "Reporte mensual de eventos" : "Reporte de eventos", titulo: alcance === "mes" ? `${MESES[mes]} ${anio}` : fmtFechaLarga(alcance === "manana" ? manana : dia) };
    if (tipo === "resumen-dia") return { eyebrow: "Resumen de pedidos del día", titulo: fmtFechaLarga(dia) };
    if (tipo === "resumen-mes") return { eyebrow: "Resumen de pedidos del mes", titulo: `${MESES[mes]} ${anio}` };
    return { eyebrow: "Reporte mensual de eventos", titulo: `${MESES[mes]} ${anio}` };
  })();

  return (
    <>
        <div className="rep-controls no-print">
          <label>Tipo</label>
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoReporte)}>
            <option value="eventos">Eventos (detalle)</option>
            <option value="resumen-dia">Resumen por día</option>
            <option value="resumen-mes">Resumen por mes</option>
            <option value="resumen-evento">Resumen por evento</option>
          </select>
          {tipo === "eventos" && (
            <div className="rep-toggle">
              <button className={alcance === "manana" ? "active" : ""} onClick={() => setAlcance("manana")}>Mañana</button>
              <button className={alcance === "dia" ? "active" : ""} onClick={() => setAlcance("dia")}>Día</button>
              <button className={alcance === "mes" ? "active" : ""} onClick={() => setAlcance("mes")}>Mes</button>
            </div>
          )}
          {usaDia && <input type="date" value={dia} onChange={(e) => setDia(e.target.value)} />}
          <button className="btn btn-primary btn-sm" style={{ marginLeft: "auto" }} onClick={exportarPDF} disabled={loading || exportando}>{exportando ? "Generando…" : "Exportar a PDF"}</button>
        </div>
        <div className="modal-body" style={{ background: "var(--ivory)" }}>
          {loading ? <div className="empty">Cargando…</div> : (
            <div id="reporte-print" className="reporte">
              <div className="rep-head" data-rep-block>
                <img src="/assets/logo-blanco.png" alt="Barceló Guatemala City" />
                <div className="rep-head-t">
                  <div className="eyebrow">{encabezado.eyebrow}</div>
                  <h2 style={{ textTransform: "capitalize" }}>{encabezado.titulo}</h2>
                  <span>Hotel Barceló Guatemala City · Departamento Comercial · Banquetes</span>
                </div>
              </div>

              {/* ---- TARJETAS: Eventos (detalle) y Resumen por evento ---- */}
              {(tipo === "eventos" || tipo === "resumen-evento") && (
                porMes ? (
                  diasConEventos.length === 0 ? <p className="rep-vacio">No hay eventos registrados en {MESES[mes]} {anio}.</p>
                    : diasConEventos.map((f) => (
                      <div key={f}>
                        <div className="rep-daysep" data-rep-block data-keepnext style={{ textTransform: "capitalize" }}>{fmtFechaLarga(f)}</div>
                        {porFecha[f].map((p) => <EventoReporte key={p.id} p={p} />)}
                      </div>
                    ))
                ) : (
                  pedidos.length === 0 ? <p className="rep-vacio">No hay eventos para esta fecha.</p>
                    : pedidos.map((p) => <EventoReporte key={p.id} p={p} />)
                )
              )}

              {/* ---- RESUMEN POR DÍA / POR MES (sumatoria de artículos) ---- */}
              {(tipo === "resumen-dia" || tipo === "resumen-mes") && (
                pedidos.length === 0 ? <p className="rep-vacio">No hay pedidos en este período.</p> : (
                  <div style={{ padding: "18px 26px" }}>
                    <div className="rep-tot">{pedidos.length} evento{pedidos.length === 1 ? "" : "s"} · {totalPax} personas en total</div>
                    <table className="rep-items rep-items-full">
                      <thead><tr><th>Categoría</th><th>Artículo</th><th className="r">Cantidad total</th></tr></thead>
                      <tbody>
                        {agregados.map((it, i) => (
                          <tr key={i}><td>{it.cat}</td><td>{it.nombre}</td><td className="r"><b>{it.cant}</b></td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}

              <div className="rep-foot" data-rep-block>Generado el {generado} · Barceló Eventos &amp; Salones</div>
            </div>
          )}
        </div>
    </>
  );
}

/* ---------------- Modal "Generar reporte" (desde Controles) ---------------- */
function ReporteModal({ anio, mes, tipoInicial, diaInicial, onClose }: {
  anio: number; mes: number; tipoInicial?: TipoReporte; diaInicial?: string; onClose: () => void;
}) {
  return (
    <div className="modal-bg open" onClick={(e) => { if ((e.target as HTMLElement).className === "modal-bg open") onClose(); }}>
      <div className="modal modal-rep">
        <div className="modal-head no-print">
          <h3>Generar reporte</h3>
          <button className="close-x" onClick={onClose}>×</button>
        </div>
        <ReporteContenido anio={anio} mes={mes} tipoInicial={tipoInicial} diaInicial={diaInicial} />
      </div>
    </div>
  );
}

/* ---------------- Vista de solo reportes (rol "reporte") ---------------- */
export function ReportesView({ email }: { email: string }) {
  const now = new Date();
  const [anio, setAnio] = useState(ANIO_ACTUAL);
  const [mes, setMes] = useState(now.getMonth());
  async function salir() {
    await getSupabaseBrowser().auth.signOut().catch(() => {});
    window.location.href = "/personal/login";
  }
  return (
    <section className="section">
      <div className="wrap wrap-xwide">
        <div className="staff-bar">
          <div>
            <div className="eyebrow">Reportes · {email}</div>
            <h2 style={{ fontSize: 34 }}>Reportes de banquetes</h2>
          </div>
          <button className="btn btn-ghost" onClick={salir}>Cerrar sesión</button>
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
        </div>
        <div className="rep-standalone">
          <ReporteContenido anio={anio} mes={mes} />
        </div>
      </div>
    </section>
  );
}

/* ---------------- Tabla del mes completo (estilo Excel) ---------------- */
function PedidosMes({ fechas, pedidosPorFecha, esAdmin, email, onEditar, onChange }: {
  fechas: string[]; pedidosPorFecha: Record<string, Pedido[]>; esAdmin: boolean; email: string;
  onEditar: (p: Pedido) => void; onChange: () => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [fEjec, setFEjec] = useState("");
  const [fSalon, setFSalon] = useState("");
  const [fServ, setFServ] = useState("");
  const [fEstado, setFEstado] = useState(""); // "", "editable", "bloqueado"

  async function liberar(p: Pedido) {
    if (!confirm(`¿Liberar el pedido "${p.evento || "sin nombre"}"? Devuelve las piezas al inventario del día.`)) return;
    setBusy(p.id);
    const r = await liberarPedido(p.id);
    setBusy(null);
    if (r.ok) onChange(); else alert(r.error);
  }

  // Lista plana de todos los pedidos del mes (para armar los filtros y buscar)
  const todos = useMemo(() => fechas.flatMap((f) => pedidosPorFecha[f] || []), [fechas, pedidosPorFecha]);
  const ejecutivas = useMemo(() => Array.from(new Set(todos.map((p) => p.ejecutiva).filter(Boolean) as string[])).sort(), [todos]);
  const salones = useMemo(() => Array.from(new Set(todos.map((p) => p.salon).filter(Boolean) as string[])).sort(), [todos]);
  const servicios = useMemo(() => Array.from(new Set(todos.map((p) => p.servicio).filter(Boolean) as string[])).sort(), [todos]);
  const puedeEditar = (p: Pedido) => esAdmin || p.creado_por === email;

  // Pedidos filtrados, re-agrupados por fecha
  const filtrados = useMemo(() => {
    const term = q.toLowerCase().trim();
    const g: Record<string, Pedido[]> = {};
    todos.forEach((p) => {
      if (term) {
        const texto = [p.evento, p.ejecutiva, p.salon, p.servicio, ...itemsDePedido(p).map((i) => i.nombre)].join(" ").toLowerCase();
        if (!texto.includes(term)) return;
      }
      if (fEjec && p.ejecutiva !== fEjec) return;
      if (fSalon && p.salon !== fSalon) return;
      if (fServ && p.servicio !== fServ) return;
      if (fEstado === "editable" && !puedeEditar(p)) return;
      if (fEstado === "bloqueado" && puedeEditar(p)) return;
      (g[p.fecha] ||= []).push(p);
    });
    return g;
  // eslint-disable-next-line
  }, [todos, q, fEjec, fSalon, fServ, fEstado, esAdmin, email]);

  const hayFiltros = !!(q || fEjec || fSalon || fServ || fEstado);
  const limpiar = () => { setQ(""); setFEjec(""); setFSalon(""); setFServ(""); setFEstado(""); };

  if (!todos.length) {
    return <div className="empty">No hay pedidos en este mes. Use “+ Nuevo pedido” para registrar el primero.</div>;
  }

  const diasConPedidos = fechas.filter((f) => (filtrados[f] || []).length > 0);

  const toolbar = (
    <TablaToolbar q={q} setQ={setQ} placeholder="Buscar evento, salón, artículo…" hayFiltros={hayFiltros} onLimpiar={limpiar}>
      <FiltroSelect value={fEjec} onChange={setFEjec}>
        <option value="">Ejecutiva</option>{ejecutivas.map((x) => <option key={x} value={x}>{x}</option>)}
      </FiltroSelect>
      <FiltroSelect value={fSalon} onChange={setFSalon}>
        <option value="">Salón</option>{salones.map((x) => <option key={x} value={x}>{x}</option>)}
      </FiltroSelect>
      <FiltroSelect value={fServ} onChange={setFServ}>
        <option value="">Servicio</option>{servicios.map((x) => <option key={x} value={x}>{x}</option>)}
      </FiltroSelect>
      <FiltroSelect value={fEstado} onChange={setFEstado}>
        <option value="">Estado</option>
        <option value="editable">Editables</option>
        <option value="bloqueado">Bloqueados</option>
      </FiltroSelect>
    </TablaToolbar>
  );

  if (!diasConPedidos.length) {
    return <>{toolbar}<div className="tbl-noresult">Ningún pedido coincide con la búsqueda o los filtros.</div></>;
  }

  return (
    <>
    {toolbar}
    <div className="xls-wrap has-toolbar">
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
          {diasConPedidos.map((fecha) => (
            <FilasDia key={fecha} fecha={fecha} delDia={filtrados[fecha]}
              esAdmin={esAdmin} email={email} busy={busy} onLiberar={liberar} onEditar={onEditar} />
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

function FilasDia({ fecha, delDia, esAdmin, email, busy, onLiberar, onEditar }: {
  fecha: string; delDia: Pedido[]; esAdmin: boolean; email: string;
  busy: string | null; onLiberar: (p: Pedido) => void; onEditar: (p: Pedido) => void;
}) {
  const celdaFecha = (idx: number) => (
    <td className={`c-fecha ${idx === 0 ? "f-first" : "f-rest"}`}>
      {idx === 0 ? <><b>{Number(fecha.split("-")[2])}</b> <span className="f-dow">{diaSemana(fecha)}</span></> : ""}
    </td>
  );
  return (
    <>
      {(delDia || []).map((p, idx) => (
        <tr key={p.id} className={`xls-lock ${idx === 0 ? "day-start" : ""}`}>
          {celdaFecha(idx)}
          <td>{p.ejecutiva || "—"}</td>
          <td className="c-ev">{p.evento || "—"}</td>
          <td>{p.salon || "—"}</td>
          <td>{p.servicio || "—"}{p.hora_inicio ? <span className="c-hora">{hhmm(p.hora_inicio)}–{fromMin(toMin(p.hora_inicio) + (p.duracion_min || 0))}</span> : ""}</td>
          <td className="c-num">{p.pax}</td>
          <td>{celdaDiseno([{ id: p.centro1_id, cant: p.centro1_cant }, { id: p.centro2_id, cant: p.centro2_cant }])}</td>
          <td>{celdaDiseno([{ id: p.mantel1_id, cant: p.mantel1_cant }, { id: p.mantel2_id, cant: p.mantel2_cant }])}</td>
          <td>{celdaDiseno([{ id: p.cubre1_id, cant: p.cubre1_cant }, { id: p.cubre2_id, cant: p.cubre2_cant }])}</td>
          <td>{p.silla_id ? <>{nombre(p.silla_id)} <b>×{p.pax}</b></> : <span className="c-dash">—</span>}</td>
          <td>{p.bajaplato_id ? <>{nombre(p.bajaplato_id)} <b>×{p.pax}</b></> : <span className="c-dash">—</span>}</td>
          <td>{p.servilleta_id ? <>{nombre(p.servilleta_id)} <b>×{p.pax}</b></> : <span className="c-dash">—</span>}</td>
          <td className="c-estado">
            {(esAdmin || p.creado_por === email) ? (
              <>
                <button className="xls-free" onClick={() => onEditar(p)}>Editar</button>{" "}
                <button className="xls-free" style={{ color: "#B0413B" }} onClick={() => onLiberar(p)} disabled={busy === p.id}>{busy === p.id ? "…" : "Liberar"}</button>
              </>
            ) : (
              <span className="lock-badge" title={`Registrado por ${(p.creado_por || "").split("@")[0]}`}>🔒 Bloqueado</span>
            )}
          </td>
        </tr>
      ))}
    </>
  );
}

/* ---------------- Detalle del pedido (resumen diario por fecha) ---------------- */
function DetalleTab({ fechas, esAdmin, dia, setDia }: { fechas: string[]; esAdmin: boolean; dia: string; setDia: (d: string) => void }) {
  const [disp, setDisp] = useState<Disponibilidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [fCat, setFCat] = useState("");
  const [fSem, setFSem] = useState(""); // "", "ok", "warn", "bad"

  async function cargar(d = dia) {
    setLoading(true);
    const data = await disponibilidadFecha(d);
    setDisp(data); setLoading(false);
  }
  useEffect(() => {
    if (!fechas.includes(dia)) { setDia(fechas[0]); return; }
    cargar(dia); /* eslint-disable-next-line */
  }, [dia, fechas]);

  async function cambiarExistencia(id: string, patch: { stock_base?: number; limpieza_min?: number }) {
    // Actualización local inmediata (sin recargar la tabla): evita el "parpadeo"
    // que interrumpía la edición. El saldo se recalcula al vuelo para el stock.
    setDisp((prev) => prev.map((x) => {
      if (x.id !== id) return x;
      const next = { ...x, ...patch };
      if (typeof patch.stock_base === "number") next.saldo = patch.stock_base - next.solicitado;
      return next;
    }));
    const r = await actualizarExistencia(id, patch);
    if (!r.ok) { alert(r.error); cargar(); } // solo recarga si hubo error, para revertir
  }

  const rows = useMemo(() => disp.map((d) => ({ ...d, faltante: d.saldo < 0 ? -d.saldo : 0 })), [disp]);

  const cats = useMemo(() => Array.from(new Set(disp.map((d) => d.categoria))), [disp]);
  const rowsFiltradas = useMemo(() => {
    const term = q.toLowerCase().trim();
    return rows.filter((d) => {
      if (term && !`${CAT_LABEL[d.categoria] ?? d.categoria} ${d.articulo}`.toLowerCase().includes(term)) return false;
      if (fCat && d.categoria !== fCat) return false;
      if (fSem && semaforo(d.saldo) !== fSem) return false;
      return true;
    });
  }, [rows, q, fCat, fSem]);
  const hayFiltros = !!(q || fCat || fSem);
  const limpiar = () => { setQ(""); setFCat(""); setFSem(""); };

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
      {!loading && rows.length > 0 && (
        <TablaToolbar flush q={q} setQ={setQ} placeholder="Buscar artículo o categoría…" hayFiltros={hayFiltros} onLimpiar={limpiar}>
          <FiltroSelect value={fCat} onChange={setFCat}>
            <option value="">Categoría</option>{cats.map((c) => <option key={c} value={c}>{CAT_LABEL[c] ?? c}</option>)}
          </FiltroSelect>
          <FiltroSelect value={fSem} onChange={setFSem}>
            <option value="">Disponibilidad</option>
            <option value="ok">Verde · más de 5</option>
            <option value="warn">Amarillo · 1 a 5</option>
            <option value="bad">Rojo · agotado</option>
          </FiltroSelect>
        </TablaToolbar>
      )}
      {loading ? <div className="empty">Cargando…</div> : !rows.length ? (
        <div className="empty">Sin datos de inventario. Ejecute <code>controles.sql</code> en Supabase.</div>
      ) : (
        <div className="xls-wrap has-toolbar">
          <table className="xls-table det-table">
            <colgroup>
              <col className="cw1" /><col className="cw2" /><col /><col className="cwlimp" /><col /><col /><col />
            </colgroup>
            <thead>
              <tr>
                <th>Categoría</th><th>Artículo</th><th className="c-num">Stock base</th>
                <th className="c-num">Duración de limpieza (h)</th>
                <th className="c-num">Solicitado</th><th className="c-num">Saldo</th><th className="c-num">Faltante</th>
              </tr>
            </thead>
            <tbody>
              {rowsFiltradas.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: "30px 16px", color: "var(--muted)" }}>Ningún artículo coincide con la búsqueda o los filtros.</td></tr>
              ) : rowsFiltradas.map((d) => (
                <tr key={d.id} className={`det-${semaforo(d.saldo)}`}>
                  <td>{CAT_LABEL[d.categoria] ?? d.categoria}</td>
                  <td className="c-ev">{d.articulo}</td>
                  <td className="c-num">
                    {esAdmin ? (
                      <input className="limp-input" type="number" min={0}
                        defaultValue={d.stock_base}
                        onBlur={(e) => { const v = Math.max(0, Math.round(Number(e.target.value) || 0)); if (v !== d.stock_base) cambiarExistencia(d.id, { stock_base: v }); }} />
                    ) : d.stock_base}
                  </td>
                  <td className="c-num">
                    {esAdmin ? (
                      <input className="limp-input" type="number" min={0} step={0.5}
                        defaultValue={d.limpieza_min ? d.limpieza_min / 60 : 0}
                        onBlur={(e) => { const h = Number(e.target.value) || 0; if (Math.round(h * 60) !== d.limpieza_min) cambiarExistencia(d.id, { limpieza_min: Math.round(h * 60) }); }} />
                    ) : (
                      <span>{d.limpieza_min ? d.limpieza_min / 60 : 0}</span>
                    )}
                  </td>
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
  hora_inicio: "18:00", duracion_min: 300,
  centro1_id: "", centro1_cant: 0, centro2_id: "", centro2_cant: 0,
  mantel1_id: "", mantel1_cant: 0, mantel2_id: "", mantel2_cant: 0,
  cubre1_id: "", cubre1_cant: 0, cubre2_id: "", cubre2_cant: 0,
  silla_id: "", bajaplato_id: "", servilleta_id: "",
});

const formDesdePedido = (p: Pedido): NuevoPedido => ({
  fecha: p.fecha, ejecutiva: p.ejecutiva || "", evento: p.evento || "", salon: p.salon || "",
  servicio: p.servicio || "Cena", pax: p.pax, hora_inicio: p.hora_inicio || "18:00", duracion_min: p.duracion_min || 300,
  centro1_id: p.centro1_id || "", centro1_cant: p.centro1_cant, centro2_id: p.centro2_id || "", centro2_cant: p.centro2_cant,
  mantel1_id: p.mantel1_id || "", mantel1_cant: p.mantel1_cant, mantel2_id: p.mantel2_id || "", mantel2_cant: p.mantel2_cant,
  cubre1_id: p.cubre1_id || "", cubre1_cant: p.cubre1_cant, cubre2_id: p.cubre2_id || "", cubre2_cant: p.cubre2_cant,
  silla_id: p.silla_id || "", bajaplato_id: p.bajaplato_id || "", servilleta_id: p.servilleta_id || "",
});

function PedidoForm({ fecha, pedido, onClose, onSaved }: { fecha: string; pedido?: Pedido; onClose: () => void; onSaved: () => void }) {
  const editMode = !!pedido;
  const [f, setF] = useState<NuevoPedido>(pedido ? formDesdePedido(pedido) : emptyForm(fecha));
  const [inicio, setInicio] = useState(hhmm(pedido?.hora_inicio) || "18:00");
  const [fin, setFin] = useState(pedido ? fromMin(toMin(pedido.hora_inicio || "18:00") + (pedido.duracion_min || 300)) : "23:00");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof NuevoPedido, v: string | number) => setF((s) => ({ ...s, [k]: v }));

  async function guardar() {
    setErr("");
    if (!f.fecha) { setErr("Seleccione la fecha del evento."); return; }
    if (!f.evento.trim()) { setErr("Ingrese el nombre del evento."); return; }
    if (!f.salon) { setErr("Seleccione el salón."); return; }
    if (!(f.pax >= 1)) { setErr("Ingrese los pax (al menos 1)."); return; }
    if (!/^\d{2}:\d{2}$/.test(inicio) || !/^\d{2}:\d{2}$/.test(fin)) { setErr("Ingrese la hora de inicio y de fin (HH:MM)."); return; }
    const dur = durEntre(inicio, fin);
    if (dur < 30) { setErr("La hora de fin debe ser al menos 30 minutos después del inicio."); return; }
    const datos: NuevoPedido = { ...f, hora_inicio: inicio, duracion_min: dur };
    setSaving(true);
    const r = editMode ? await actualizarPedido(pedido!.id, datos) : await crearPedido(datos);
    setSaving(false);
    if (r.ok) onSaved(); else setErr(r.error || "No se pudo guardar el pedido.");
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
          <h3>{editMode ? "Editar pedido" : "Nuevo pedido"} · <span style={{ textTransform: "capitalize" }}>{fmtFechaLarga(f.fecha)}</span></h3>
          <button className="close-x" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field"><label>Fecha del evento <span className="req">*</span></label><input type="date" value={f.fecha} onChange={(e) => set("fecha", e.target.value)} /></div>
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
            <div className="field"><label>Hora de inicio (24h) <span className="req">*</span></label><HoraInput value={inicio} onChange={setInicio} /></div>
            <div className="field"><label>Hora de fin (24h) <span className="req">*</span></label><HoraInput value={fin} onChange={setFin} /></div>
          </div>
          <p className="form-hint" style={{ borderTop: "none", paddingTop: 0, marginTop: 4 }}>Formato 24h (ej. 18:00 a 23:00). El mobiliario queda reservado desde la hora de inicio hasta el fin del evento más el tiempo de limpieza de cada artículo.</p>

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
          <button className="btn btn-primary" onClick={guardar} disabled={saving}>{saving ? "Guardando…" : editMode ? "Guardar cambios" : "Registrar y bloquear"}</button>
        </div>
      </div>
    </div>
  );
}
