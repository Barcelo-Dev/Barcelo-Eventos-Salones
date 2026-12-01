// Los usuarios inician sesión con un nombre corto; internamente se usa un correo sintético.
export const DOMINIO_USUARIOS = "barcelo.local";
export const emailDeUsuario = (u: string) =>
  u.includes("@") ? u.trim().toLowerCase() : `${u.trim().toLowerCase()}@${DOMINIO_USUARIOS}`;
export const usuarioDeEmail = (e: string | null | undefined) => (e || "").split("@")[0];
