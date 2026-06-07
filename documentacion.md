# ConsorcioConnect — Documentación del Proyecto

> PWA de gestión y marketplace hiperlocal para consorcios y barrios cerrados.

---

## Stack técnico (costo $0)

| Capa | Herramienta | Plan gratuito | Límite relevante |
|---|---|---|---|
| Frontend | React + Vite + TypeScript | — | — |
| Deploy | Cloudflare Pages | Free | Ilimitado para sitios estáticos |
| Backend / DB | Supabase | Free | 500MB DB · 1GB Storage · 50K MAU |
| Auth | Supabase Auth | Free | Incluido |
| Dominio | Subdominio .qzz.io / .us.kg | Free | — |
| SSL | Cloudflare (delegación) | Free | — |
| Backups | Cloudflare R2 + Workers cron | Free | 10GB R2 · 100K req/día |
| PDF export | React-pdf (client-side) | — | Sin servidor |

### Migración a producción (cuando aplique)
- Dominio: registrar `.com.ar` (~$8 USD/año en NIC.ar)
- Supabase: upgrade a Pro ($25/mes) para backups automáticos y pausa deshabilitada
- Storage: evaluar Cloudflare R2 vs Supabase Storage según volumen de fotos

---

## Modelo de datos — tablas core

```
consorcios       id · codigo · nombre · tipo (vertical/horizontal) · unidades_total
perfiles         id · consorcio_id · user_id · nombre · unidad · rol · reputacion_score · total_transacciones
publicaciones    id · consorcio_id · autor_id · categoria · subcategoria · titulo · descripcion · precio · disponibilidad · estado · created_at
calificaciones   id · from_perfil_id · to_perfil_id · publicacion_id · score (1-5) · comentario · created_at
votaciones       id · consorcio_id · titulo · descripcion · tipo_quorum · fecha_cierre · estado
votos            id · votacion_id · perfil_id · opcion · created_at  ← solo-insert, sin UPDATE/DELETE
audit_log        id · consorcio_id · user_id · accion · payload · created_at  ← solo-insert
```

**RLS**: todas las tablas filtran por `consorcio_id` extraído del JWT claim. Ningún vecino accede a datos de otro consorcio.

### Reglas de negocio clave
- `calificaciones`: solo pueden calificar los dos perfiles involucrados en la publicación (autor + interesado). Un perfil no puede calificarse a sí mismo. Máximo 1 calificación por publicacion_id por par de usuarios.
- `reputacion_score` en perfiles: promedio calculado (o columna computada) de `calificaciones` recibidas. Se muestra siempre que haya >= 3 calificaciones; si hay menos, se muestra "Nuevo".
- `votos` y `audit_log`: inserción única vía RLS — garantía técnica de inmutabilidad.

---

## Categorías y subcategorías

### Objetos
- Venta
- Regalo / Donación
- Préstamo (con devolución)

### Servicios
- Gastronomía (viandas, repostería, catering vecinal)
- Reparaciones y mantenimiento (plomería, electricidad, pintura, albañilería)
- Manualidades y artesanías
- Clases y tutorías (idiomas, música, apoyo escolar)
- Cuidado de mascotas (paseos, guardería domiciliaria)
- Transporte y mandados (dentro del barrio/consorcio)

### Cocheras
- Por horas
- Por días / fines de semana
- Mensual

### Herramientas y Equipos
- Préstamo gratuito
- Alquiler por día

> Para MVP: las publicaciones de servicios llevan un campo `disponibilidad` (texto libre, ej. "sábados por la mañana" o "bajo pedido"). Sin sistema de agenda en Fase 1.

---

## Fases del proyecto

### FASE 1 — MVP Marketplace (meta: validar adopción)
**Duración estimada**: 3-4 semanas
**Criterio de salida**: 10+ publicaciones activas en al menos 1 piloto con 15+ vecinos registrados

#### Funcionalidades
- [ ] Registro con código de consorcio + email (magic link Supabase)
- [ ] Alta de consorcio por superadmin (manual en DB por ahora)
- [ ] Publicar objeto/servicio (foto, título, descripción, precio, categoría + subcategoría, disponibilidad para servicios)
- [ ] Listado con filtros por categoría
- [ ] Botón "Me interesa" → deep link WhatsApp con mensaje preformateado
- [ ] Mis publicaciones (editar / marcar como cerrado/vendido)
- [ ] PWA installable (manifest + service worker básico)
- [ ] Perfil básico (nombre, unidad, foto) — sin puntuación visible todavía

#### Fuera de scope Fase 1
- Sistema de reputación visible (solo se crea la tabla `calificaciones`, no hay UI)
- Chat interno, pagos, notificaciones push, votaciones

---

### FASE 2 — Comunidad, Reputación y Retención (meta: engagement sostenido)
**Duración estimada**: 3-4 semanas post-Fase 1
**Criterio de salida**: 40% de los registrados vuelve sin ser convocado por WhatsApp; al menos 20 calificaciones registradas

#### Funcionalidades
- [ ] Sistema de reputación: tras marcar una publicación como "cerrada", ambas partes pueden calificarse (1-5 estrellas + comentario opcional)
- [ ] Score visible en perfil y en cada publicación del autor
- [ ] Badges automáticos:
  - "Nuevo vecino" (0-4 calificaciones)
  - "Vecino de confianza" (5+ con promedio >= 4.0)
  - "Top del barrio" (15+ con promedio >= 4.5)
- [ ] Cartelera del consorcio (avisos del administrador)
- [ ] Feed cronológico de publicaciones recientes
- [ ] Notificaciones in-app (badge / alert al abrir)
- [ ] Bot de WhatsApp opt-in: aviso al grupo cuando hay publicación nueva (Baileys / Twilio sandbox)
- [ ] Búsqueda por texto libre (título + descripción)
- [ ] Filtro por score mínimo de vendedor

#### Lógica anti-gaming
- Solo pueden calificarse mutuamente usuarios con al menos 1 interacción registrada en la misma publicación
- El administrador puede moderar (ocultar) comentarios con reporte de múltiples usuarios
- Score no visible si < 3 calificaciones (previene manipulación con pocas muestras)

---

### FASE 3 — Gestión Formal (meta: enganchar al administrador)
**Duración estimada**: 4-6 semanas post-Fase 2
**Criterio de salida**: 1 administrador real usa la plataforma para una asamblea formal

#### Funcionalidades
- [ ] Votaciones con quorum configurable (50%+1 / 2/3 / unanimidad)
- [ ] Voto ponderado por porcentaje de unidad funcional (opcional por consorcio)
- [ ] Cierre automático por fecha o quorum alcanzado
- [ ] Audit log inmutable de todas las acciones
- [ ] Exportación de acta en PDF (fecha, asistentes, votos, resultado, hash SHA-256)
- [ ] Backup automático a R2 (Cloudflare Worker cron, tablas críticas)
- [ ] Panel del administrador (gestión de vecinos, publicaciones, estadísticas, moderación)

---

### FASE 4 — Monetización (meta: primer MRR)
**Criterio de salida**: 1 consorcio en plan pago

#### Modelo
- Vecinos: siempre gratis
- Administrador: suscripción mensual por consorcio activo
  - Plan Base: cartelera + votaciones simples
  - Plan Pro: actas PDF + audit log + backup + moderación + soporte prioritario
- Futuro: comisión sobre cocheras y servicios cuando se integre MercadoPago
- Diferenciador de monetización: el historial de reputación es un activo del consorcio (data de quién es confiable) — refuerza el lock-in del plan Pro

---

## Criterios de aceptación

### CA-01: Registro con código de consorcio
- **Dado** un usuario con email válido y código correcto
- **Cuando** completa el registro
- **Entonces** queda asociado al consorcio correcto y no puede ver datos de otros consorcios

- **Dado** un usuario con código incorrecto o inexistente
- **Cuando** intenta registrarse
- **Entonces** recibe error claro y no se crea el perfil

### CA-02: Publicación de objeto o servicio
- **Dado** un vecino logueado que publica un servicio
- **Cuando** completa el formulario (foto, título, categoría "Servicios", disponibilidad en texto)
- **Entonces** la publicación aparece en el listado con el campo de disponibilidad visible

- **Dado** un vecino de otro consorcio
- **Cuando** intenta acceder a la publicación por URL directa
- **Entonces** recibe 403 / no ve el contenido

### CA-03: Deep link WhatsApp
- **Dado** un vecino que hace clic en "Me interesa"
- **Cuando** el sistema genera el deep link
- **Entonces** WhatsApp se abre con mensaje que incluye: nombre del objeto/servicio, unidad del oferente, referencia a la app
- **Y** el link funciona en iOS y Android

### CA-04: Aislamiento entre consorcios (RLS)
- **Dado** un usuario autenticado del consorcio A
- **Cuando** hace cualquier query (GET, POST, PATCH)
- **Entonces** solo puede leer/escribir registros donde `consorcio_id` = el suyo
- **Test**: query directa a Supabase REST API con JWT de consorcio A intentando leer filas del consorcio B → debe retornar vacío

### CA-05: PWA installable
- **Dado** el usuario abre la app en Chrome mobile (Android)
- **Cuando** el navegador detecta el manifest y service worker
- **Entonces** aparece el banner "Agregar a pantalla de inicio"
- **Y** la app funciona offline mostrando el último estado cacheado

### CA-06: Votación con quorum
- **Dado** una votación configurada con quorum 50%+1 y 10 unidades
- **Cuando** votan 6 vecinos
- **Entonces** el sistema cierra la votación automáticamente y registra el resultado
- **Y** el registro en `votos` es inmutable (no se puede hacer UPDATE ni DELETE via RLS)

### CA-07: Acta en PDF
- **Dado** una votación cerrada
- **Cuando** el administrador exporta el acta
- **Entonces** el PDF contiene: título, fecha de apertura y cierre, lista de votantes con su opción, resultado final, y hash SHA-256
- **Y** el PDF generado en dos momentos distintos con los mismos datos produce el mismo hash

### CA-08: Audit log inmutable
- **Dado** cualquier acción relevante (publicar, votar, modificar cartelera)
- **Cuando** se ejecuta
- **Entonces** existe un registro en `audit_log` con user_id, timestamp UTC, acción y payload
- **Y** ningún usuario (incluyendo admin) puede hacer UPDATE o DELETE sobre esa tabla

### CA-09: Backup automático
- **Dado** el Worker cron configurado
- **Cuando** ejecuta (cada 4 días)
- **Entonces** existe un archivo JSON/CSV en R2 con las tablas `votos` y `audit_log` del día
- **Y** el Worker también hace ping a Supabase para evitar la pausa por inactividad

### CA-10: Sistema de calificaciones
- **Dado** una publicación marcada como "cerrada" por su autor
- **Cuando** el autor o el interesado accede al perfil del otro
- **Entonces** ve el botón "Calificar" activo por 7 días después del cierre

- **Dado** un usuario que intenta calificar a alguien con quien nunca interactuó
- **Cuando** intenta enviar la calificación
- **Entonces** recibe error de permisos (RLS rechaza el INSERT)

- **Dado** un perfil con >= 3 calificaciones
- **Cuando** otro vecino ve su publicación
- **Entonces** ve el score promedio (estrellas) y el badge correspondiente

---

## Pilotos

### Piloto A — Caballito (Vertical)
- Tipo: edificio de departamentos, alta densidad
- Dolor principal: espacio y cocheras
- Categorías prioritarias: **Cocheras**, **Objetos**, **Servicios** (reparaciones domiciliarias)
- Métrica clave: publicaciones de cocheras activas / semana
- Champion requerido: conserje o presidente del consorcio
- Tamaño estimado: 30-80 unidades

### Piloto B — San Sebastián (Horizontal)
- Tipo: barrio cerrado, baja densidad
- Dolor principal: herramientas de jardín, servicios de mantenimiento, logística interna
- Categorías prioritarias: **Herramientas**, **Servicios** (jardinería, reparaciones, transporte interno)
- Métrica clave: solicitudes de servicios y préstamos completadas / semana
- Champion requerido: administración del barrio
- Tamaño estimado: 100-300 lotes
- Nota: el tamaño más grande hace que la reputación sea más crítica (no todos se conocen)

---

## Métricas de validación por fase

| Métrica | Fase 1 | Fase 2 | Fase 3 |
|---|---|---|---|
| Vecinos registrados | 15+ por piloto | 40+ por piloto | — |
| Publicaciones activas | 10+ | 30+ (incluir >= 5 servicios) | — |
| Calificaciones registradas | — | 20+ | — |
| Retención D7 | — | 40%+ | — |
| Votaciones completadas | — | — | 1+ formal |
| Administrador activo | — | — | 1+ pagando |

---

## Riesgos y mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Supabase pausa por inactividad | Alta | Alto | Worker cron de ping cada 4 días |
| Cold start — nadie publica | Alta | Alto | Champion pre-carga 10 publicaciones antes del lanzamiento |
| Desconfianza por dominio raro | Media | Medio | Contexto en el mensaje de WhatsApp; migrar a .com.ar en Fase 2 |
| PWA no installable en iOS | Alta | Medio | Instrucciones claras en onboarding; documentar limitación |
| RLS mal diseñado | Baja | Muy alto | Diseñar y testear RLS antes de escribir frontend |
| Scope creep entre fases | Alta | Alto | Cada fase tiene criterio de salida estricto |
| Gaming del sistema de reputación | Media | Medio | Calificación solo entre pares con interacción registrada; score oculto con < 3 muestras |
| Servicios sin cumplimiento — fraude | Media | Alto | Reputación visible reduce incentivo; en MVP el riesgo lo asume el vecino (como en cualquier marketplace) |

---

## Decisiones técnicas registradas

| Decisión | Alternativa descartada | Razón |
|---|---|---|
| No procesar pagos en MVP | MercadoPago desde el inicio | Reduce complejidad, valida primero si hay demanda |
| Deep link WhatsApp para contacto | Chat interno | Aprovecha infraestructura de confianza existente |
| Código de consorcio para acceso | Invitación por email | Más simple de distribuir en un grupo de WhatsApp |
| Backups a R2 via Worker | Supabase Pro | Mantiene costo $0 en MVP |
| PDF generado client-side | Lambda/Edge function | Sin servidor, sin costo, funciona offline |
| audit_log solo-insert via RLS | Soft delete con flag | Garantía técnica de inmutabilidad, no solo de proceso |
| Reputación en Fase 2, tabla en Fase 1 | Reputación desde el día 1 | Sin historial de transacciones, el sistema no tiene datos; crear la tabla desde Fase 1 evita migración |
| Score oculto con < 3 calificaciones | Mostrar siempre | Previene gaming con muestras pequeñas y protege a usuarios nuevos |
| Servicios sin sistema de agenda | Calendar / slots desde MVP | Aumenta complejidad sin validar primero si hay demanda; disponibilidad en texto libre es suficiente para MVP |
