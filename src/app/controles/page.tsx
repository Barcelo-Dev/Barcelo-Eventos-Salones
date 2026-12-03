import { getSupabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { rolDe } from "@/lib/auth";
import ControlesPanel from "@/components/ControlesPanel";
export const dynamic = "force-dynamic";

export default async function ControlesPage() {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const rol = rolDe(user?.app_metadata);
  if (rol === "reporte") redirect("/reportes");
  return <ControlesPanel email={user?.email ?? ""} rol={rol} />;
}
