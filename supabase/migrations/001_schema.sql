-- ============================================================
-- ConsorcioConnect — Schema v1
-- ============================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

create type tipo_consorcio as enum ('vertical', 'horizontal');
create type rol_perfil    as enum ('vecino', 'admin', 'superadmin');
create type cat_principal as enum ('objetos', 'servicios', 'cocheras', 'herramientas');
create type estado_pub    as enum ('activa', 'cerrada', 'vendida', 'pausada');
create type tipo_quorum   as enum ('mayoria_simple', 'dos_tercios', 'unanimidad');
create type estado_vot    as enum ('abierta', 'cerrada', 'cancelada');

-- ============================================================
-- CONSORCIOS
-- ============================================================

create table consorcios (
    id               uuid primary key default gen_random_uuid(),
    codigo           text unique not null,
    nombre           text not null,
    tipo             tipo_consorcio not null default 'vertical',
    unidades_total   integer not null default 1,
    created_at       timestamptz not null default now()
);

-- ============================================================
-- PERFILES (uno por usuario por consorcio)
-- ============================================================

create table perfiles (
    id                   uuid primary key default gen_random_uuid(),
    consorcio_id         uuid not null references consorcios(id) on delete cascade,
    user_id              uuid not null references auth.users(id) on delete cascade,
    nombre               text not null,
    unidad               text not null,
    foto_url             text,
    rol                  rol_perfil not null default 'vecino',
    reputacion_score     numeric(3,2),
    total_calificaciones integer not null default 0,
    created_at           timestamptz not null default now(),
    unique (consorcio_id, user_id)
);

create index idx_perfiles_user_id      on perfiles(user_id);
create index idx_perfiles_consorcio_id on perfiles(consorcio_id);

-- ============================================================
-- PUBLICACIONES
-- ============================================================

create table publicaciones (
    id              uuid primary key default gen_random_uuid(),
    consorcio_id    uuid not null references consorcios(id) on delete cascade,
    autor_id        uuid not null references perfiles(id) on delete cascade,
    categoria       cat_principal not null,
    subcategoria    text,
    titulo          text not null,
    descripcion     text,
    precio          numeric(12,2),
    precio_negociable boolean not null default false,
    disponibilidad  text,
    foto_urls       text[] default '{}',
    estado          estado_pub not null default 'activa',
    created_at      timestamptz not null default now(),
    updated_at      timestamptz not null default now()
);

create index idx_pub_consorcio_id on publicaciones(consorcio_id);
create index idx_pub_autor_id     on publicaciones(autor_id);
create index idx_pub_estado       on publicaciones(estado);
create index idx_pub_categoria    on publicaciones(categoria);

-- ============================================================
-- CALIFICACIONES
-- ============================================================

create table calificaciones (
    id               uuid primary key default gen_random_uuid(),
    from_perfil_id   uuid not null references perfiles(id) on delete cascade,
    to_perfil_id     uuid not null references perfiles(id) on delete cascade,
    publicacion_id   uuid not null references publicaciones(id) on delete cascade,
    score            smallint not null check (score between 1 and 5),
    comentario       text,
    created_at       timestamptz not null default now(),
    unique (from_perfil_id, to_perfil_id, publicacion_id),
    check (from_perfil_id <> to_perfil_id)
);

create index idx_cal_to_perfil on calificaciones(to_perfil_id);

-- Trigger: recalcular reputacion_score en perfiles cuando llega una calificacion nueva
create or replace function recalcular_reputacion()
returns trigger language plpgsql security definer as $$
begin
    update perfiles
    set
        reputacion_score     = (select round(avg(score)::numeric, 2) from calificaciones where to_perfil_id = NEW.to_perfil_id),
        total_calificaciones = (select count(*) from calificaciones where to_perfil_id = NEW.to_perfil_id)
    where id = NEW.to_perfil_id;
    return NEW;
end;
$$;

create trigger trg_reputacion
after insert on calificaciones
for each row execute function recalcular_reputacion();

-- ============================================================
-- VOTACIONES
-- ============================================================

create table votaciones (
    id             uuid primary key default gen_random_uuid(),
    consorcio_id   uuid not null references consorcios(id) on delete cascade,
    titulo         text not null,
    descripcion    text,
    opciones       text[] not null default array['A favor','En contra','Abstención'],
    tipo_quorum    tipo_quorum not null default 'mayoria_simple',
    quorum_pct     integer not null default 50,
    fecha_cierre   timestamptz,
    estado         estado_vot not null default 'abierta',
    creado_por     uuid references perfiles(id),
    created_at     timestamptz not null default now()
);

create index idx_vot_consorcio_id on votaciones(consorcio_id);

-- ============================================================
-- VOTOS (INMUTABLE — sin UPDATE ni DELETE via RLS)
-- ============================================================

create table votos (
    id           uuid primary key default gen_random_uuid(),
    votacion_id  uuid not null references votaciones(id) on delete cascade,
    perfil_id    uuid not null references perfiles(id) on delete cascade,
    opcion       text not null,
    created_at   timestamptz not null default now(),
    unique (votacion_id, perfil_id)
);

create index idx_votos_votacion_id on votos(votacion_id);

-- ============================================================
-- AUDIT LOG (INMUTABLE — sin UPDATE ni DELETE via RLS)
-- ============================================================

create table audit_log (
    id           uuid primary key default gen_random_uuid(),
    consorcio_id uuid references consorcios(id),
    user_id      uuid references auth.users(id),
    accion       text not null,
    payload      jsonb,
    created_at   timestamptz not null default now()
);

create index idx_audit_consorcio_id on audit_log(consorcio_id);

-- Trigger: updated_at en publicaciones
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin NEW.updated_at = now(); return NEW; end;
$$;

create trigger trg_pub_updated_at
before update on publicaciones
for each row execute function set_updated_at();
