-- =========================================================================
--  Barceló Guatemala City — Esquema de base de datos (Supabase / Postgres)
--  Ejecuta este archivo en: Supabase Dashboard → SQL Editor → New query.
-- =========================================================================

-- ---------- TABLAS ----------
create table if not exists salones (
  id          text primary key,
  nombre      text not null,
  tono        text,
  categoria   text,
  descripcion text,
  banquete    int,
  auditorio   int,
  area        numeric,
  renta       numeric
);

create table if not exists cotizaciones (
  id            uuid primary key default gen_random_uuid(),
  ref           text unique not null,
  salon_id      text references salones(id),
  salon_nombre  text,
  nombre        text,
  apellido      text,
  correo        text,
  telefono      text,
  tipo          text,
  pax           int,
  fecha         date,
  horario       text,
  mensaje       text,
  montaje       text,
  apartado      text,
  status        text not null default 'solicitada',
  lineas        jsonb not null default '[]'::jsonb,
  descuento     numeric not null default 0,
  respuesta     text default '',
  historial     jsonb not null default '[]'::jsonb,
  created_at    timestamptz not null default now(),
  confirmada_at timestamptz
);
create index if not exists cotizaciones_status_idx on cotizaciones(status);

create table if not exists visitas (
  dia    date primary key,
  conteo int not null default 0
);

-- ---------- SEED DE SALONES ----------
insert into salones (id,nombre,tono,categoria,descripcion,banquete,auditorio,area,renta) values
 ('naciones','Las Naciones','t1','salones','Nuestro gran salón. Techos altos, ideal para bodas de gala y congresos de gran formato.',1140,1500,864,12000),
 ('piedras','Piedras Negras','t2','salones','Amplio y versátil, perfecto para banquetes y convenciones medianas.',240,270,215.36,6500),
 ('reyes','Reyes','t2','salones','Salón de gran elegancia para galas, bodas temáticas y celebraciones de lujo, con espacio para escenario y grandes montajes.',500,750,531.81,6000),
 ('jardin','Jardín','t3','salones','Jardín interior con fuente y ambiente natural bajo techo, ideal para cócteles, recepciones y bodas al aire libre.',150,200,156,5500),
 ('dorado','El Dorado','t4','salones','Elegante y luminoso, favorito para bodas y cenas de gala.',300,400,368.64,5000),
 ('xelaju','Xelajú','t3','salones','Espacio equilibrado para reuniones corporativas y eventos sociales.',240,270,215.36,4000),
 ('zacapa','Zacapa','t5','salones','Ambiente cálido para celebraciones íntimas y capacitaciones.',50,70,82.5,3000),
 ('coban','Cobán','t7','salones','Salón acogedor ideal para juntas ejecutivas y talleres.',50,70,82.5,2500),
 ('flores','Flores','t6','salones','El más íntimo, pensado para reuniones pequeñas y desayunos de trabajo.',50,70,77,1800)
on conflict (id) do nothing;

-- ---------- RLS ----------
alter table salones      enable row level security;
alter table cotizaciones enable row level security;
alter table visitas      enable row level security;

drop policy if exists salones_public_read on salones;
create policy salones_public_read on salones for select using (true);

-- El público (anon) NO accede directo a cotizaciones: usa las funciones RPC de abajo.
-- El personal autenticado tiene acceso total.
drop policy if exists cot_staff_all on cotizaciones;
create policy cot_staff_all on cotizaciones for all to authenticated using (true) with check (true);

drop policy if exists visitas_staff_read on visitas;
create policy visitas_staff_read on visitas for select to authenticated using (true);

-- ---------- FUNCIONES (SECURITY DEFINER) ----------
-- Crear cotización (pública): genera ref, líneas iniciales e historial.
create or replace function crear_cotizacion(p jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_salon salones; v_ref text; v_pax int := coalesce((p->>'pax')::int,0); v_row cotizaciones;
        v_renta numeric; v_apartado text; v_montaje text;
begin
  select * into v_salon from salones where id = p->>'salon_id';
  if v_salon.id is null then raise exception 'Salón inválido'; end if;
  v_renta    := coalesce((p->>'renta_salon')::numeric, v_salon.renta);
  v_apartado := coalesce(nullif(p->>'apartado',''), 'Salón completo');
  v_montaje  := coalesce(nullif(p->>'montaje',''), 'Banquete (mesas redondas)');
  v_ref := 'COT-' || to_char(now(),'YYMMDD') || '-' || lpad((floor(random()*900)+100)::text,3,'0');
  insert into cotizaciones (ref,salon_id,salon_nombre,nombre,apellido,correo,telefono,tipo,pax,fecha,horario,mensaje,montaje,apartado,status,lineas,historial)
  values (v_ref, v_salon.id, v_salon.nombre, p->>'nombre', p->>'apellido', p->>'correo', p->>'telefono',
          p->>'tipo', v_pax, (p->>'fecha')::date, p->>'horario', coalesce(p->>'mensaje',''), v_montaje, v_apartado, 'solicitada',
          jsonb_build_array(
            jsonb_build_object('desc','Renta de salón — '||v_salon.nombre||' ('||v_apartado||')','cant',1,'precio',v_renta),
            jsonb_build_object('desc','Servicio de banquete (estimado)','cant',v_pax,'precio',250)
          ),
          jsonb_build_array(jsonb_build_object('estado','solicitada','nota','El cliente envió su solicitud de cotización.','por','Cliente','fecha',now())))
  returning * into v_row;
  return to_jsonb(v_row);
end; $$;

-- Obtener por referencia (pública)
create or replace function obtener_cotizacion(p_ref text)
returns jsonb language sql security definer set search_path = public as $$
  select to_jsonb(c) from cotizaciones c where c.ref = p_ref;
$$;

-- Confirmar por referencia (pública): solo si está 'cotizada'
create or replace function confirmar_cotizacion(p_ref text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_row cotizaciones;
begin
  update cotizaciones
     set status='confirmada', confirmada_at=now(),
         historial = historial || jsonb_build_array(jsonb_build_object('estado','confirmada','nota','El cliente aceptó la proforma y confirmó su reserva.','por','Cliente','fecha',now()))
   where ref=p_ref and status='cotizada'
   returning * into v_row;
  if v_row.id is null then
    return (select to_jsonb(c) from cotizaciones c where c.ref=p_ref);
  end if;
  return to_jsonb(v_row);
end; $$;

-- Registrar visita (pública)
create or replace function registrar_visita()
returns void language sql security definer set search_path = public as $$
  insert into visitas(dia,conteo) values (current_date,1)
  on conflict (dia) do update set conteo = visitas.conteo + 1;
$$;

grant execute on function crear_cotizacion(jsonb)     to anon, authenticated;
grant execute on function obtener_cotizacion(text)    to anon, authenticated;
grant execute on function confirmar_cotizacion(text)  to anon, authenticated;
grant execute on function registrar_visita()          to anon, authenticated;

-- =========================================================================
--  USUARIOS DEL PERSONAL
--  Créalos en: Supabase Dashboard → Authentication → Users → Add user
--  (email + contraseña, marca "Auto confirm"). Cualquier usuario autenticado
--  tendrá acceso al panel /personal.
-- =========================================================================
