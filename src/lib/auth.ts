// Los usuarios inician sesión con un nombre corto; internamente se usa un correo sintético.
export const DOMINIO_USUARIOS = "barcelo.local";
// Identificador de esta aplicación. La base de datos (auth.users) se comparte con otro
// proyecto; esta etiqueta permite mostrar solo los usuarios de Barceló Eventos.
export const APP_ID = "barcelo-eventos";
export const emailDeUsuario = (u: string) =>
  u.includes("@") ? u.trim().toLowerCase() : `${u.trim().toLowerCase()}@${DOMINIO_USUARIOS}`;
export const usuarioDeEmail = (e: string | null | undefined) => (e || "").split("@")[0];

// Roles de la aplicación:
//  - admin    : controla todo (pedidos, inventario, usuarios, cotizaciones, reportes)
//  - normal   : rol "ejecutiva" (registra y consulta pedidos; no gestiona usuarios)
//  - reporte  : solo puede entrar al modo reporte (ver y generar reportes)
export type Rol = "admin" | "normal" | "reporte";
export const rolDe = (appMetadata: any): Rol => {
  const r = (appMetadata as any)?.rol;
  return r === "admin" ? "admin" : r === "reporte" ? "reporte" : "normal";
};
