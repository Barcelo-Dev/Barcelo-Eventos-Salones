import { listarCotizaciones, listarVisitas } from "./actions";
import StaffDashboard from "@/components/StaffDashboard";
import { getSupabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { rolDe } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function PersonalPage() {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const rol = rolDe(user?.app_metadata);
  if (rol === "reporte") redirect("/reportes");
  const [quotes, visitas] = await Promise.all([listarCotizaciones(), listarVisitas()]);
  return <StaffDashboard initialQuotes={quotes} visitas={visitas} email={user?.email ?? ""} rol={rol} />;
}
