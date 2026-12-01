export type Existencia = { id: string; categoria: string; articulo: string; stock_base: number; limpieza_min: number };
export type Disponibilidad = { id: string; categoria: string; articulo: string; stock_base: number; limpieza_min: number; solicitado: number; saldo: number };

export type Pedido = {
  id: string; fecha: string; ejecutiva: string | null; evento: string | null;
  salon: string | null; servicio: string | null; pax: number;
  hora_inicio: string | null; duracion_min: number | null;
  centro1_id: string | null; centro1_cant: number; centro2_id: string | null; centro2_cant: number;
  mantel1_id: string | null; mantel1_cant: number; mantel2_id: string | null; mantel2_cant: number;
  cubre1_id: string | null; cubre1_cant: number; cubre2_id: string | null; cubre2_cant: number;
  silla_id: string | null; bajaplato_id: string | null; servilleta_id: string | null;
  demanda: Record<string, number>;
  bloqueado: boolean; creado_por: string; created_at: string; updated_at: string;
};

export type NuevoPedido = {
  fecha: string; ejecutiva: string; evento: string; salon: string; servicio: string; pax: number;
  hora_inicio: string; duracion_min: number;
  centro1_id: string; centro1_cant: number; centro2_id: string; centro2_cant: number;
  mantel1_id: string; mantel1_cant: number; mantel2_id: string; mantel2_cant: number;
  cubre1_id: string; cubre1_cant: number; cubre2_id: string; cubre2_cant: number;
  silla_id: string; bajaplato_id: string; servilleta_id: string;
};
