"use server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Pedido, Disponibilidad, NuevoPedido } from "@/lib/controles-types";

async function requireUser() {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("No autorizado");
  return { supabase, user };
}

export async function listarPedidos(fecha: string): Promise<Pedido[]> {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("pedidos").select("*").eq("fecha", fecha).order("created_at", { ascending: true });
  return (data as Pedido[]) ?? [];
}

export async function listarPedidosRango(desde: string, hasta: string): Promise<Pedido[]> {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("pedidos").select("*").gte("fecha", desde).lte("fecha", hasta)
    .order("fecha", { ascending: true }).order("created_at", { ascending: true });
  return (data as Pedido[]) ?? [];
}

export async function disponibilidadFecha(fecha: string): Promise<Disponibilidad[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("disponibilidad_fecha", { p_fecha: fecha });
  if (error) return [];
  return (data as Disponibilidad[]) ?? [];
}

export async function crearPedido(input: NuevoPedido) {
  try {
    const { supabase, user } = await requireUser();
    const payload = { ...input, creado_por: user.email };
    const { data, error } = await supabase.rpc("crear_pedido", { p: payload });
    if (error) return { ok: false as const, error: error.message };
    revalidatePath("/controles");
    return { ok: true as const, pedido: data as Pedido };
  } catch (e: any) {
    return { ok: false as const, error: e.message ?? "Error al crear el pedido" };
  }
}

export async function actualizarPedido(id: string, input: NuevoPedido) {
  try {
    const { supabase } = await requireUser();
    const { data, error } = await supabase.rpc("actualizar_pedido", { p_id: id, p: input });
    if (error) return { ok: false as const, error: error.message };
    revalidatePath("/controles");
    return { ok: true as const, pedido: data as Pedido };
  } catch (e: any) {
    return { ok: false as const, error: e.message ?? "Error al editar el pedido" };
  }
}

export async function actualizarExistencia(id: string, patch: { stock_base?: number; limpieza_min?: number }) {
  try {
    const { supabase } = await requireUser();
    const limpio: Record<string, number> = {};
    if (typeof patch.stock_base === "number") limpio.stock_base = Math.max(0, Math.round(patch.stock_base));
    if (typeof patch.limpieza_min === "number") limpio.limpieza_min = Math.max(0, Math.round(patch.limpieza_min));
    const { error } = await supabase.from("existencias").update(limpio).eq("id", id);
    if (error) return { ok: false as const, error: /row-level security|policy/i.test(error.message) ? "Solo un administrador puede editar el inventario." : error.message };
    return { ok: true as const };
  } catch (e: any) {
    return { ok: false as const, error: e.message ?? "Error al actualizar el inventario" };
  }
}

export async function liberarPedido(id: string) {
  try {
    const { supabase } = await requireUser();
    const { error } = await supabase.rpc("liberar_pedido", { p_id: id });
    if (error) return { ok: false as const, error: error.message };
    revalidatePath("/controles");
    return { ok: true as const };
  } catch (e: any) {
    return { ok: false as const, error: e.message ?? "Error al liberar" };
  }
}
