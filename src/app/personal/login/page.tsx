"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { emailDeUsuario } from "@/lib/auth";
export default function LoginPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  async function login() {
    setErr(""); setLoading(true);
    const { error } = await getSupabaseBrowser().auth.signInWithPassword({ email: emailDeUsuario(usuario), password: pass });
    setLoading(false);
    if (error) { setErr("Usuario o contraseña incorrectos."); return; }
    router.push("/personal"); router.refresh();
  }
  return (
    <section className="section"><div className="wrap">
      <div className="staff-gate">
        <img src="/assets/icono.png" alt="" style={{ width: 52, height: 52, borderRadius: 12, marginBottom: 12 }} />
        <div className="eyebrow">Acceso interno</div>
        <h2 style={{ fontSize: 30, margin: "8px 0 4px" }}>Panel de personal</h2>
        <p style={{ color: "var(--muted)", fontSize: 14, margin: "0 0 20px" }}>Ingrese su usuario y contraseña.</p>
        <div className="field" style={{ textAlign: "left", marginBottom: 12 }}><label>Usuario</label><input value={usuario} onChange={(e) => setUsuario(e.target.value)} placeholder="Ej. Usuario" autoComplete="username" /></div>
        <div className="field" style={{ textAlign: "left" }}><label>Contraseña</label><input type="password" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") login(); }} placeholder="••••••••" autoComplete="current-password" /></div>
        <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginTop: 16 }} onClick={login} disabled={loading}>{loading ? "Ingresando…" : "Ingresar"}</button>
        {err && <p style={{ color: "#B0413B", fontSize: 13, marginTop: 12 }}>{err}</p>}
      </div>
    </div></section>
  );
}
