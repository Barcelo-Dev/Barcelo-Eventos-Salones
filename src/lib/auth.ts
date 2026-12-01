// Los usuarios inician sesión con un nombre corto; internamente se usa un correo sintético.
export const DOMINIO_USUARIOS = "barcelo.local";
// Identificador de esta aplicación. La base de datos (auth.users) se comparte con otro
// proyecto; esta etiqueta permite mostrar solo los usuarios de Barceló Eventos.
export const APP_ID = "barcelo-eventos";
export const emailDeUsuario = (u: string) =>
  u.includes("@") ? u.trim().toLowerCase() : `${u.trim().toLowerCase()}@${DOMINIO_USUARIOS}`;
export const usuarioDeEmail = (e: string | null | undefined) => (e || "").split("@")[0];
