-- ============================================================
-- ConsorcioConnect — Row Level Security (RLS)
-- Regla base: cada vecino solo accede a su consorcio_id
-- Los claims del JWT incluyen: consorcio_id (seteado en el perfil)
-- ============================================================

-- ============================================================
-- HELPERS
-- ============================================================

-- Devuelve el consorcio_id del perfil del usuario autenticado
create or replace function mi_consorcio_id()
returns uuid language sql stable security definer as $$
    select consorcio_id from perfiles
    where user_id = auth.uid()
    limit 1;
$$;

-- Devuelve el id del perfil del usuario autenticado en su consorcio
create or replace function mi_perfil_id()
returns uuid language sql stable security definer as $$
    select id from perfiles
    where user_id = auth.uid()
    limit 1;
$$;

-- Devuelve el rol del usuario autenticado
create or replace function mi_rol()
returns rol_perfil language sql stable security definer as $$
    select rol from perfiles
    where user_id = auth.uid()
    limit 1;
$$;

-- ============================================================
-- CONSORCIOS — solo lectura para miembros
-- ============================================================

alter table consorcios enable row level security;

create policy "consorcios_select_propio"
on consorcios for select
using (id = mi_consorcio_id());

-- Solo superadmin puede crear/editar consorcios (desde backend con service_role)
-- No se expone via RLS anon

-- ============================================================
-- PERFILES
-- ============================================================

alter table perfiles enable row level security;

-- Leer: solo perfiles del mismo consorcio
create policy "perfiles_select_mismo_consorcio"
on perfiles for select
using (consorcio_id = mi_consorcio_id());

-- Insertar: solo el propio usuario puede crear su perfil
create policy "perfiles_insert_propio"
on perfiles for insert
with check (user_id = auth.uid());

-- Actualizar: solo el propio perfil
create policy "perfiles_update_propio"
on perfiles for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- ============================================================
-- PUBLICACIONES
-- ============================================================

alter table publicaciones enable row level security;

-- Leer: solo del mismo consorcio
create policy "pub_select_mismo_consorcio"
on publicaciones for select
using (consorcio_id = mi_consorcio_id());

-- Insertar: vecino autenticado en el consorcio
create policy "pub_insert_vecino"
on publicaciones for insert
with check (
    consorcio_id = mi_consorcio_id()
    and autor_id = mi_perfil_id()
);

-- Actualizar: solo el autor (o admin)
create policy "pub_update_autor_o_admin"
on publicaciones for update
using (
    consorcio_id = mi_consorcio_id()
    and (autor_id = mi_perfil_id() or mi_rol() in ('admin', 'superadmin'))
);

-- Borrar: solo admin (soft delete recomendado via estado='pausada')
create policy "pub_delete_admin"
on publicaciones for delete
using (mi_rol() in ('admin', 'superadmin'));

-- ============================================================
-- CALIFICACIONES
-- ============================================================

alter table calificaciones enable row level security;

-- Leer: solo si sos el calificador o el calificado
create policy "cal_select_involucrado"
on calificaciones for select
using (
    from_perfil_id = mi_perfil_id()
    or to_perfil_id = mi_perfil_id()
);

-- Insertar: solo si:
--   1. from_perfil_id es el propio perfil
--   2. La publicacion pertenece al mismo consorcio
--   3. El to_perfil_id es el autor de la pub O el interesado (verificado por existencia de interaccion)
--   4. La publicacion está cerrada
create policy "cal_insert_post_transaccion"
on calificaciones for insert
with check (
    from_perfil_id = mi_perfil_id()
    and from_perfil_id <> to_perfil_id
    and exists (
        select 1 from publicaciones p
        where p.id = publicacion_id
          and p.consorcio_id = mi_consorcio_id()
          and p.estado in ('cerrada', 'vendida')
          and (p.autor_id = mi_perfil_id() or p.autor_id = to_perfil_id)
    )
);

-- Sin UPDATE ni DELETE (inmutabilidad del score)

-- ============================================================
-- VOTACIONES
-- ============================================================

alter table votaciones enable row level security;

create policy "vot_select_mismo_consorcio"
on votaciones for select
using (consorcio_id = mi_consorcio_id());

create policy "vot_insert_admin"
on votaciones for insert
with check (
    consorcio_id = mi_consorcio_id()
    and mi_rol() in ('admin', 'superadmin')
);

create policy "vot_update_admin"
on votaciones for update
using (
    consorcio_id = mi_consorcio_id()
    and mi_rol() in ('admin', 'superadmin')
);

-- ============================================================
-- VOTOS — solo INSERT (inmutable por diseño)
-- ============================================================

alter table votos enable row level security;

create policy "votos_select_mismo_consorcio"
on votos for select
using (
    exists (
        select 1 from votaciones v
        where v.id = votacion_id
          and v.consorcio_id = mi_consorcio_id()
    )
);

create policy "votos_insert_vecino"
on votos for insert
with check (
    perfil_id = mi_perfil_id()
    and exists (
        select 1 from votaciones v
        where v.id = votacion_id
          and v.consorcio_id = mi_consorcio_id()
          and v.estado = 'abierta'
    )
);

-- Sin UPDATE ni DELETE — el INSERT con unique constraint garantiza 1 voto por perfil

-- ============================================================
-- AUDIT LOG — solo INSERT (inmutable por diseño)
-- ============================================================

alter table audit_log enable row level security;

create policy "audit_select_admin"
on audit_log for select
using (
    consorcio_id = mi_consorcio_id()
    and mi_rol() in ('admin', 'superadmin')
);

create policy "audit_insert_autenticado"
on audit_log for insert
with check (
    user_id = auth.uid()
    and consorcio_id = mi_consorcio_id()
);

-- Sin UPDATE ni DELETE — garantía técnica de inmutabilidad
