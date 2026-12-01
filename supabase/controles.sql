-- =========================================================================
--  Barceló Guatemala City — Módulo CONTROLES (Control de pedidos de banquetes)
--  Ejecuta este archivo en Supabase → SQL Editor DESPUÉS de schema.sql.
--  Registra pedidos por fecha, descuenta inventario y evita la sobreventa.
-- =========================================================================

-- ---------- EXISTENCIAS (stock base por artículo) ----------
create table if not exists existencias (
  id         text primary key,
  categoria  text not null,          -- mantel | cubremantel | silla | bajaplato | servilleta | centro
  articulo   text not null,
  stock_base int  not null default 0
);

insert into existencias (id,categoria,articulo,stock_base) values
  ('mantel-mantel-para-tipo-escuela-azul','mantel','Mantel para tipo Escuela Azul',230),
  ('mantel-mantel-para-tipo-escuela-blanco','mantel','Mantel para tipo Escuela Blanco',100),
  ('mantel-largo-blanco','mantel','Largo Blanco',515),
  ('mantel-redondo-blanco','mantel','Redondo Blanco',490),
  ('mantel-redondo-cafe','mantel','Redondo Café',51),
  ('mantel-redondo-plateado','mantel','Redondo Plateado',37),
  ('mantel-redondo-arena','mantel','Redondo Arena',88),
  ('mantel-redondo-verde-de-olivo','mantel','Redondo Verde de Olivo',65),
  ('mantel-redondo-gris-mate','mantel','Redondo gris mate',40),
  ('mantel-redondo-negro','mantel','Redondo Negro',89),
  ('mantel-redondo-rojo-tafeta','mantel','Redondo rojo tafeta',24),
  ('mantel-redondo-corinto','mantel','Redondo corinto',78),
  ('mantel-redondo-azul','mantel','Redondo azul',97),
  ('mantel-mantel-rosa-mexicano','mantel','Mantel rosa mexicano',44),
  ('mantel-mantel-rosado','mantel','Mantel rosado',26),
  ('mantel-mantel-celeste','mantel','Mantel celeste',45),
  ('mantel-mantel-lila','mantel','Mantel lila',33),
  ('mantel-mantel-azul-de-brin','mantel','Mantel azul de brin',95),
  ('mantel-mantel-plateado','mantel','Mantel plateado',90),
  ('mantel-mantel-arena-de-brin','mantel','Mantel arena de brin',93),
  ('mantel-mantel-blanco-de-lujo','mantel','Mantel blanco de lujo',97),
  ('mantel-mantel-cobrizo-de-gala','mantel','Mantel cobrizo de gala',49),
  ('mantel-mantel-gold-negro-con-dorado','mantel','Mantel gold negro con dorado',75),
  ('mantel-mantel-tipo-escuela-palo-rosa','mantel','Mantel tipo escuela palo rosa',60),
  ('mantel-mantel-arena-de-cuadros','mantel','Mantel arena de cuadros',82),
  ('mantel-mantel-moztaza','mantel','Mantel moztaza',107),
  ('mantel-mantel-arena-mate','mantel','Mantel arena mate',100),
  ('mantel-mantel-verde-botella','mantel','Mantel verde Botella',86),
  ('mantel-mantel-borgona','mantel','Mantel Borgoña',97),
  ('cubremantel-rojo-navideno-nuevo','cubremantel','Rojo Navideño nuevo',89),
  ('cubremantel-dorado-de-lujo','cubremantel','Dorado de Lujo',113),
  ('cubremantel-azul-de-lujo','cubremantel','Azul de Lujo',122),
  ('cubremantel-verde-de-lujo','cubremantel','Verde de Lujo',108),
  ('cubremantel-azul-reversible','cubremantel','Azul reversible',48),
  ('cubremantel-naranja-de-lujo','cubremantel','Naranja de Lujo',45),
  ('cubremantel-dorado-de-hojas','cubremantel','Dorado de Hojas',28),
  ('cubremantel-dorado-de-gala','cubremantel','Dorado de Gala',60),
  ('cubremantel-azul-de-gala','cubremantel','Azul de Gala',46),
  ('cubremantel-crema-de-lujo','cubremantel','Crema de Lujo',65),
  ('cubremantel-gris-de-encaje','cubremantel','Gris de Encaje',80),
  ('cubremantel-cubre-de-brin-bordado','cubremantel','Cubre de Brin bordado',49),
  ('cubremantel-dorado-de-seda','cubremantel','Dorado de Seda',55),
  ('cubremantel-blanco-de-lujo-de-cuadritos','cubremantel','Blanco de lujo de cuadritos',71),
  ('cubremantel-gris-reversible','cubremantel','Gris Reversible',84),
  ('cubremantel-azul-de-flores-redondo','cubremantel','Azul de Flores Redondo',82),
  ('cubremantel-coral-redondo','cubremantel','Coral Redondo',33),
  ('cubremantel-turqueza-redondo','cubremantel','Turqueza Redondo',86),
  ('cubremantel-vintage-crema','cubremantel','Vintage Crema',96),
  ('cubremantel-vintage-blanco','cubremantel','Vintage blanco',99),
  ('cubremantel-vintage-dorado','cubremantel','Vintage dorado',49),
  ('cubremantel-vintage-ocre','cubremantel','Vintage ocre',100),
  ('cubremantel-caminos-de-cuadritos-negros','cubremantel','Caminos de cuadritos negros',74),
  ('cubremantel-caminos-de-color-rojo','cubremantel','Caminos de color rojo',50),
  ('cubremantel-camino-morado','cubremantel','Camino morado',95),
  ('cubremantel-camino-verde','cubremantel','Camino verde',96),
  ('cubremantel-camino-azul','cubremantel','Camino azul',89),
  ('cubremantel-morado-lila-organza','cubremantel','Morado lila organza',60),
  ('cubremantel-fucsia-acorrugado-redondo','cubremantel','Fucsia acorrugado redondo',27),
  ('silla-negra','silla','Negra',600),
  ('silla-roja','silla','Roja',600),
  ('silla-blanca-licra','silla','Blanca licra',1000),
  ('silla-funda-blanca-normal','silla','Funda Blanca normal',1133),
  ('silla-crema','silla','Crema',100),
  ('silla-negra-con-franja','silla','Negra con franja',400),
  ('silla-funda-beige-de-licras','silla','Funda Beige de licras',125),
  ('silla-funda-azul-de-licra','silla','Funda Azul De Licra',758),
  ('silla-funda-negra-de-licra','silla','Funda Negra De Licra',526),
  ('silla-funda-arena-de-licra','silla','Funda Arena De Licra',246),
  ('silla-sillas-chanel','silla','Sillas Chanel',300),
  ('bajaplato-dorado-nuevo-de-puntos','bajaplato','Dorado nuevo de puntos',596),
  ('bajaplato-dorado-de-lineas','bajaplato','Dorado de líneas',380),
  ('bajaplato-plateado','bajaplato','Plateado',750),
  ('servilleta-azul-marino','servilleta','Azul marino',550),
  ('servilleta-azul-pavo','servilleta','Azul pavo',582),
  ('servilleta-corintas','servilleta','Corintas',581),
  ('servilleta-rojas','servilleta','Rojas',578),
  ('servilleta-negras','servilleta','Negras',985),
  ('servilleta-verde-botella','servilleta','Verde botella',589),
  ('servilleta-blancas-recientes','servilleta','Blancas recientes',2400),
  ('servilleta-crema','servilleta','Crema',200),
  ('servilleta-blanca-en-operacion','servilleta','blanca en operación',1000),
  ('centro-n-1','centro','N-1',30),
  ('centro-n-2','centro','N-2',30),
  ('centro-n-3','centro','N-3',30),
  ('centro-n-4','centro','N-4',30),
  ('centro-n-5','centro','N-5',21),
  ('centro-n-6','centro','N-6',30),
  ('centro-n-7','centro','N-7',28),
  ('centro-n-8','centro','N-8',21),
  ('centro-n-9','centro','N-9',30),
  ('centro-n-10','centro','N-10',30),
  ('centro-n-11','centro','N-11',30)
on conflict (id) do update set articulo = excluded.articulo;  -- refresca nombres; el stock se respeta si ya existe

-- ---------- PEDIDOS (una fila por evento) ----------
create table if not exists pedidos (
  id           uuid primary key default gen_random_uuid(),
  fecha        date not null,
  ejecutiva    text,
  evento       text,
  salon        text,
  servicio     text,                 -- Desayuno | Almuerzo | Cena
  pax          int  not null default 0,
  -- diseños elegidos (hasta 2 por categoría) + cantidades
  centro1_id   text, centro1_cant int default 0,
  centro2_id   text, centro2_cant int default 0,
  mantel1_id   text, mantel1_cant int default 0,
  mantel2_id   text, mantel2_cant int default 0,
  cubre1_id    text, cubre1_cant  int default 0,
  cubre2_id    text, cubre2_cant  int default 0,
  -- artículos por PAX (cantidad = pax): se elige el tipo
  silla_id     text,
  bajaplato_id text,
  servilleta_id text,
  -- demanda consolidada {item_id: cantidad} para calcular inventario rápido
  demanda      jsonb not null default '{}'::jsonb,
  -- control / bloqueo
  bloqueado    boolean not null default true,
  creado_por   text not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists pedidos_fecha_idx on pedidos(fecha);

-- ---------- RLS: solo personal autenticado ----------
alter table existencias enable row level security;
alter table pedidos     enable row level security;

drop policy if exists exist_staff_read on existencias;
create policy exist_staff_read on existencias for select to authenticated using (true);
drop policy if exists exist_staff_upd on existencias;
create policy exist_staff_upd on existencias for update to authenticated using (true) with check (true);

drop policy if exists pedidos_staff_read on pedidos;
create policy pedidos_staff_read on pedidos for select to authenticated using (true);
-- Escritura/borrado directos se hacen por funciones; el dueño puede editar/liberar su fila:
drop policy if exists pedidos_owner_mod on pedidos;
create policy pedidos_owner_mod on pedidos for update to authenticated using (creado_por = auth.email()) with check (creado_por = auth.email());
drop policy if exists pedidos_owner_del on pedidos;
create policy pedidos_owner_del on pedidos for delete to authenticated using (creado_por = auth.email());

-- ---------- Construir mapa de demanda desde los campos ----------
-- _acum: suma c unidades a la clave k dentro del mapa d (ignora claves vacías/0)
create or replace function _acum(d jsonb, k text, c int) returns jsonb
language sql immutable as $$
  select case
    when k is null or k = '' or c is null or c <= 0 then d
    else jsonb_set(d, array[k], to_jsonb(coalesce((d->>k)::int,0) + c))
  end;
$$;

-- _demanda: consolida {item_id: cantidad} a partir de los campos del pedido
create or replace function _demanda(p jsonb) returns jsonb
language plpgsql immutable as $$
declare d jsonb := '{}'::jsonb; v_pax int := coalesce((p->>'pax')::int,0);
begin
  -- centros, manteles y cubremanteles (cantidad explícita; si se repite diseño, se suma)
  d := _acum(d, p->>'centro1_id',  coalesce((p->>'centro1_cant')::int,0));
  d := _acum(d, p->>'centro2_id',  coalesce((p->>'centro2_cant')::int,0));
  d := _acum(d, p->>'mantel1_id',  coalesce((p->>'mantel1_cant')::int,0));
  d := _acum(d, p->>'mantel2_id',  coalesce((p->>'mantel2_cant')::int,0));
  d := _acum(d, p->>'cubre1_id',   coalesce((p->>'cubre1_cant')::int,0));
  d := _acum(d, p->>'cubre2_id',   coalesce((p->>'cubre2_cant')::int,0));
  -- artículos por PAX (una unidad por invitado)
  d := _acum(d, p->>'silla_id',      v_pax);
  d := _acum(d, p->>'bajaplato_id',  v_pax);
  d := _acum(d, p->>'servilleta_id', v_pax);
  return d;
end; $$;

-- ---------- Totales comprometidos por fecha ----------
create or replace function comprometido_fecha(p_fecha date, p_excluir uuid default null)
returns table(item_id text, cant bigint)
language sql stable security definer set search_path = public as $$
  select e.key, sum((e.value)::int)::bigint
  from pedidos pp, jsonb_each_text(pp.demanda) e
  where pp.fecha = p_fecha and (p_excluir is null or pp.id <> p_excluir)
  group by e.key;
$$;

-- ---------- Disponibilidad (semáforo) por fecha ----------
create or replace function disponibilidad_fecha(p_fecha date)
returns table(id text, categoria text, articulo text, stock_base int, solicitado bigint, saldo bigint)
language sql stable security definer set search_path = public as $$
  select x.id, x.categoria, x.articulo, x.stock_base,
         coalesce(c.cant,0) as solicitado,
         (x.stock_base - coalesce(c.cant,0)) as saldo
  from existencias x
  left join comprometido_fecha(p_fecha) c on c.item_id = x.id
  order by x.categoria, x.articulo;
$$;

-- ---------- Crear pedido (con bloqueo anti-sobreventa) ----------
create or replace function crear_pedido(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_fecha date := (p->>'fecha')::date;
  v_dem jsonb;
  v_row pedidos;
  v_falt text := '';
  r record;
begin
  if v_fecha is null then raise exception 'Fecha requerida'; end if;
  -- serializa los pedidos de la MISMA fecha: dos usuarios no compiten por la última pieza
  perform pg_advisory_xact_lock(hashtext('pedido-' || v_fecha::text));

  v_dem := _demanda(p);

  -- valida contra el saldo actual de la fecha
  for r in
    select e.key as item_id, (e.value)::int as cant from jsonb_each_text(v_dem) e
  loop
    declare v_saldo bigint;
    begin
      select x.stock_base - coalesce(c.cant,0) into v_saldo
      from existencias x
      left join comprometido_fecha(v_fecha) c on c.item_id = x.id
      where x.id = r.item_id;
      if v_saldo is null then
        v_falt := v_falt || format('• %s: no está registrado en existencias%s', r.item_id, chr(10));
      elsif r.cant > v_saldo then
        v_falt := v_falt || format('• %s: pide %s, disponibles %s%s',
          (select articulo from existencias where id=r.item_id), r.cant, greatest(v_saldo,0), chr(10));
      end if;
    end;
  end loop;

  if v_falt <> '' then
    raise exception 'No hay inventario suficiente para la fecha %: %', v_fecha, chr(10) || v_falt;
  end if;

  insert into pedidos (fecha,ejecutiva,evento,salon,servicio,pax,
      centro1_id,centro1_cant,centro2_id,centro2_cant,
      mantel1_id,mantel1_cant,mantel2_id,mantel2_cant,
      cubre1_id,cubre1_cant,cubre2_id,cubre2_cant,
      silla_id,bajaplato_id,servilleta_id,demanda,bloqueado,creado_por)
  values (v_fecha, p->>'ejecutiva', p->>'evento', p->>'salon', p->>'servicio', coalesce((p->>'pax')::int,0),
      nullif(p->>'centro1_id',''), coalesce((p->>'centro1_cant')::int,0), nullif(p->>'centro2_id',''), coalesce((p->>'centro2_cant')::int,0),
      nullif(p->>'mantel1_id',''), coalesce((p->>'mantel1_cant')::int,0), nullif(p->>'mantel2_id',''), coalesce((p->>'mantel2_cant')::int,0),
      nullif(p->>'cubre1_id',''),  coalesce((p->>'cubre1_cant')::int,0),  nullif(p->>'cubre2_id',''),  coalesce((p->>'cubre2_cant')::int,0),
      nullif(p->>'silla_id',''), nullif(p->>'bajaplato_id',''), nullif(p->>'servilleta_id',''),
      v_dem, true, coalesce(nullif(p->>'creado_por',''), auth.email(), 'desconocido'))
  returning * into v_row;

  return to_jsonb(v_row);
end; $$;

-- ---------- Liberar (borrar) un pedido: solo su creador o admin ----------
create or replace function liberar_pedido(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_row pedidos;
begin
  select * into v_row from pedidos where id = p_id;
  if v_row.id is null then raise exception 'Pedido no encontrado'; end if;
  if v_row.creado_por <> auth.email() then
    raise exception 'Solo % puede liberar este pedido', v_row.creado_por;
  end if;
  delete from pedidos where id = p_id;
end; $$;

grant execute on function disponibilidad_fecha(date) to authenticated;
grant execute on function comprometido_fecha(date,uuid) to authenticated;
grant execute on function crear_pedido(jsonb) to authenticated;
grant execute on function liberar_pedido(uuid) to authenticated;
