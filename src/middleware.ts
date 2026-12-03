import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return res;
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() { return req.cookies.getAll(); },
      setAll(list) {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  const rol = (user?.app_metadata as any)?.rol;
  const esReporte = rol === "reporte";

  const protegida =
    (path.startsWith("/personal") && path !== "/personal/login") ||
    path.startsWith("/controles") ||
    path.startsWith("/reportes");

  // Sin sesión en una ruta protegida → al login
  if (protegida && !user) {
    const to = req.nextUrl.clone(); to.pathname = "/personal/login";
    return NextResponse.redirect(to);
  }

  // Usuario con rol "reporte": solo puede estar en /reportes
  if (user && esReporte && path !== "/reportes" && path !== "/personal/login") {
    const to = req.nextUrl.clone(); to.pathname = "/reportes";
    return NextResponse.redirect(to);
  }

  // Ya autenticado en el login → a su pantalla según el rol
  if (path === "/personal/login" && user) {
    const to = req.nextUrl.clone(); to.pathname = esReporte ? "/reportes" : "/personal";
    return NextResponse.redirect(to);
  }
  return res;
}
export const config = { matcher: ["/personal/:path*", "/controles/:path*", "/reportes/:path*"] };
