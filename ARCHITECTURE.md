# Arquitectura de KUBO

## 1. Hoy: frontend modular sin backend

- **Vite** compila tres páginas (`index`, `salas`, `sala`). Cada una carga un módulo de entrada (`src/entries/*.js`) que arranca lo común (`core/init.js`) y la lógica de su página.
- **Módulos ES** con dependencias explícitas: `core` (sin conocimiento de salas) <- `data` <- `features` <- `pages`. Una capa solo importa de las anteriores. `npm run lint` falla si algún nombre no está importado.
- **Datos:** todo pasa por `data/storage.js` (`readJSON` / `writeJSON` / claves). Las semillas de demo están aisladas en `data/seeds.js` y las reglas de salas (`getRooms`, `newState`, `loadState`) en `data/rooms.js`.
- **Modo demo (`?demo`)**: la portada incrusta la sala en un iframe con datos en memoria; `storage.js` no lee ni escribe nada.
- **Diseño:** tres capas de tokens (base, proyecto, semánticos) y una hoja de estilos que solo usa tokens semánticos.

**Página de sala (`src/pages/sala/`):** `index.js` crea un contexto compartido `SC` (sala, estado, DOM base, funciones públicas) y llama a un `setup*(SC)` por función: `roles`, `chat`, `files`, `ai`, `viewer`, `invite`, `details`, `confirm`, `settings`, `mobile`, `sources`, `polls`, `search`, `demo`, `boot`. Un módulo lee de `SC` lo que otro publica; el orden de las llamadas en `index.js` es el orden de arranque. Para añadir una función nueva: crear `nueva.js` con `export function setupNueva(SC)` y llamarla en `index.js`.

## 2. Objetivo de producción

Monolito modular + servicios gestionados. No microservicios al inicio.

```
Navegador / app móvil
   |  HTTPS
CDN (estáticos: dist/)  +  Balanceador
   |
Backend (un despliegue, módulos separados)
   |- API REST: cuentas, salas, roles, invitaciones, archivos
   |- Tiempo real (WebSocket): chat global, presencia
   '- Servicio de IA: búsqueda en los archivos de la sala y citas
   |
PostgreSQL (+ pgvector)   Redis (pub/sub, caché, cola)   Almacén de objetos (S3)
   |
Worker de ingesta (extrae texto, trocea, indexa)   Proveedor LLM   Correo y push
```

Reglas que el backend debe garantizar (hoy las simula el cliente):
- Permisos por sala y rol (dueño, administrador, miembro) en cada petición.
- Los archivos y la IA de una sala nunca se mezclan con otra sala.
- El chat con la IA es privado por miembro.
- La aprobación de solicitudes de ingreso la decide un administrador, no el cliente.

## 3. Cómo se pasa de demo a producción (por fases)

1. **Fase 1b (hecha) — `pages/sala/` cortada por funciones** con contexto compartido `SC`. Comprobada contra la versión anterior: mismo DOM tras chat, IA, ajustes, invitar, vista previa, búsqueda, demo y puerta de invitación, en 1200 y 390 px.
2. **Fase 2 — API y datos reales.** Sustituir `readJSON/writeJSON` por un repositorio con las mismas operaciones que ya usa la app (`getRooms`, `loadState`, guardar estado de sala) apoyado en `VITE_API_URL`. Se puede hacer función a función, manteniendo `localStorage` como respaldo en desarrollo.
3. **Fase 3 — Tiempo real y archivos.** WebSocket para el chat; subida directa a almacenamiento con URLs firmadas.
4. **Fase 4 — IA.** Ingesta asíncrona e indexado con pgvector; respuestas con citas generadas en servidor.
5. **Fase 5 — Operación.** CI (lint + build), entornos de staging y producción, registros, métricas y alertas.

## 4. Decisiones

| Decisión | Motivo |
|---|---|
| Vite + JS sin framework | Conserva el código y el diseño actuales; el build da módulos, hashes de caché y un despliegue estático. |
| Monolito modular | Un solo despliegue, límites claros entre módulos; la IA se puede separar después. |
| PostgreSQL + pgvector | Un solo almacén para datos relacionales y búsqueda semántica. |
| Redis | Reparto de mensajes entre instancias y colas, sin infraestructura extra. |
