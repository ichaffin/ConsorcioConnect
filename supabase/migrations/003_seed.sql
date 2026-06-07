-- ============================================================
-- ConsorcioConnect — Seed data para pilotos
-- Ejecutar DESPUÉS de 001_schema.sql y 002_rls.sql
-- Usar service_role key (bypass RLS)
-- ============================================================

insert into consorcios (codigo, nombre, tipo, unidades_total) values
    ('CABALLITO-55', 'Edificio Caballito 55', 'vertical',   48),
    ('SANSEB-10',    'Barrio San Sebastián',   'horizontal', 180);
