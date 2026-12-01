import { getSupabaseServer } from "@/lib/supabase/server";
import ControlesPanel from "@/components/ControlesPanel";
export const dynamic = "force-dynamic";

export default async function ControlesPage() {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const rol = (user?.app_metadata as any)?.rol === "admin" ? "admin" : "normal";
  return <ControlesPanel email={user?.email ?? ""} rol={rol} />;
}
