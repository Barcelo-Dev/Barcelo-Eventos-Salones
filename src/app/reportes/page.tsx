import { getSupabaseServer } from "@/lib/supabase/server";
import { ReportesView } from "@/components/ControlesPanel";
export const dynamic = "force-dynamic";

// Vista de solo reportes. El middleware se encarga de enviar aquí a los
// usuarios con rol "reporte" y de impedirles el acceso al resto del sitio.
export default async function ReportesPage() {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  return <ReportesView email={user?.email ?? ""} />;
}
