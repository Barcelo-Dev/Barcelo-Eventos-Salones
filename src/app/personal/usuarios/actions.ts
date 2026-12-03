"use server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { emailDeUsuario, DOMINIO_USUARIOS, APP_ID, rolDe, type Rol } from "@/lib/auth";

// Normaliza el rol recibido del formulario a uno de los tres roles válidos.
const nr = (r: string): Rol => (r === "admin" ? "admin" : r === "reporte" ? "reporte" : "normal");

async function requireAdmin() {
  const s = getSupabaseServer();
  const { data: { user } } = await s.auth.getUser();
  if (!user) throw new Error("No autorizado");
  if ((user.app_metadata as any)?.rol !== "admin") throw new Error("Solo un administrador puede gestionar usuarios");
  return user;
}

export type UsuarioRow = { id: string; usuario: string; nombre: string; rol: Rol; creado: string };

export async function listarUsuarios(): Promise<UsuarioRow[]> {
  await requireAdmin();
  const admin = getSupabaseAdmin();
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  // La base se comparte con otro proyecto: mostrar solo los usuarios de esta app
  // (etiquetados con app=APP_ID) o los que usan el dominio interno de esta app.
  const esDeEstaApp = (u: any) =>
    (u.app_metadata as any)?.app === APP_ID || (u.email || "").endsWith(`@${DOMINIO_USUARIOS}`);
  return (data?.users || []).filter(esDeEstaApp).map((u) => ({
    id: u.id,
    usuario: (u.app_metadata as any)?.usuario || (u.email || "").split("@")[0],
    nombre: (u.user_metadata as any)?.nombre || "",
    rol: rolDe(u.app_metadata),
    creado: u.created_at || "",
  })).sort((a, b) => a.usuario.localeCompare(b.usuario));
}

export async function crearUsuario(input: { usuario: string; nombre: string; password: string; rol: string }) {
  try {
    await requireAdmin();
    const usuario = input.usuario.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,}$/.test(usuario)) return { ok: false as const, error: "El usuario debe tener al menos 3 caracteres (letras, números, punto, guion)." };
    if ((input.password || "").length < 6) return { ok: false as const, error: "La contraseña debe tener al menos 6 caracteres." };
    const admin = getSupabaseAdmin();
    const rol = nr(input.rol);
    const { error } = await admin.auth.admin.createUser({
      email: emailDeUsuario(usuario), password: input.password, email_confirm: true,
      app_metadata: { rol, usuario, app: APP_ID }, user_metadata: { nombre: input.nombre.trim() },
    });
    if (error) return { ok: false as const, error: /already|registered|exists/i.test(error.message) ? "Ese usuario ya existe." : error.message };
    return { ok: true as const };
  } catch (e: any) { return { ok: false as const, error: e.message ?? "Error al crear el usuario" }; }
}

export async function actualizarUsuario(id: string, input: { usuario: string; nombre: string; rol: string; password?: string }) {
  try {
    const me = await requireAdmin();
    const usuario = input.usuario.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,}$/.test(usuario)) return { ok: false as const, error: "El usuario debe tener al menos 3 caracteres (letras, números, punto, guion)." };
    const rol = nr(input.rol);
    if (me.id === id && rol !== "admin") return { ok: false as const, error: "No puedes quitarte a ti mismo el rol de administrador." };
    if (input.password && input.password.length < 6) return { ok: false as const, error: "La contraseña debe tener al menos 6 caracteres." };

    const admin = getSupabaseAdmin();
    const { data: cur } = await admin.auth.admin.getUserById(id);
    const usuarioActual = (cur?.user?.app_metadata as any)?.usuario || (cur?.user?.email || "").split("@")[0];
    const payload: any = {
      app_metadata: { ...(cur?.user?.app_metadata || {}), rol, usuario, app: APP_ID },
      user_metadata: { ...(cur?.user?.user_metadata || {}), nombre: input.nombre.trim() },
    };
    // Solo cambiar el correo interno si realmente cambió el nombre de usuario
    // (cambiar el correo invalida la sesión del usuario en Supabase).
    if (usuario !== usuarioActual) { payload.email = emailDeUsuario(usuario); payload.email_confirm = true; }
    if (input.password) payload.password = input.password;
    const { error } = await admin.auth.admin.updateUserById(id, payload);
    if (error) return { ok: false as const, error: /already|registered|exists/i.test(error.message) ? "Ese usuario ya existe." : error.message };
    // Si el admin editó su propia cuenta, su sesión queda invalidada: hay que volver a entrar.
    return { ok: true as const, esPropio: me.id === id };
  } catch (e: any) { return { ok: false as const, error: e.message ?? "Error al actualizar el usuario" }; }
}

export async function cambiarRol(id: string, rol: string) {
  try {
    await requireAdmin();
    const admin = getSupabaseAdmin();
    const { data: u } = await admin.auth.admin.getUserById(id);
    const usuario = (u?.user?.app_metadata as any)?.usuario || (u?.user?.email || "").split("@")[0];
    const { error } = await admin.auth.admin.updateUserById(id, { app_metadata: { rol: nr(rol), usuario, app: APP_ID } });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  } catch (e: any) { return { ok: false as const, error: e.message ?? "Error al cambiar el rol" }; }
}

export async function eliminarUsuario(id: string) {
  try {
    const me = await requireAdmin();
    if (me.id === id) return { ok: false as const, error: "No puedes eliminar tu propio usuario." };
    const admin = getSupabaseAdmin();
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  } catch (e: any) { return { ok: false as const, error: e.message ?? "Error al eliminar" }; }
}
