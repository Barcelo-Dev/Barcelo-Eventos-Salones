import { getSupabaseServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import UsuariosPanel from "@/components/UsuariosPanel";
export const dynamic = "force-dynamic";
export default async function UsuariosPage() {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if ((user?.app_metadata as any)?.rol !== "admin") redirect("/personal");
  return <UsuariosPanel />;
}
