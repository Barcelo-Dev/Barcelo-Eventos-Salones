"use client";
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="section">
      <div className="wrap" style={{ textAlign: "center", maxWidth: 560 }}>
        <div className="eyebrow">Algo salió mal</div>
        <h2 style={{ fontSize: 30, margin: "8px 0 10px" }}>Ocurrió un error</h2>
        <p style={{ color: "var(--muted)", marginBottom: 20 }}>{error?.message || "Error inesperado."}</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button className="btn btn-primary" onClick={() => reset()}>Reintentar</button>
          <a className="btn btn-ghost" href="/personal">Ir al panel</a>
        </div>
      </div>
    </section>
  );
}
