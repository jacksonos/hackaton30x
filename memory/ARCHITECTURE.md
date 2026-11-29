# Arquitectura (as-built)

Mapa de lo que **realmente existe** en el repo. El diseño original está en `docs/superpowers/specs/2026-11-27-historial-sin-fronteras-design.md` §6 (no se reescribe); este archivo registra el estado vivo.

**Regla:** todo PR que cambie carpetas, servicios, endpoints, variables de entorno o se desvíe del diseño actualiza este archivo **en el mismo PR**, solo en la sección que toca (para evitar conflictos entre devs).

## Componentes

| Componente | Carpeta | Tecnología | Deploy | Estado |
|---|---|---|---|---|
| Backend «belo» simulado | `backend/` | FastAPI · Python 3.12 · PyJWT (EdDSA) · SQLite | Cloud Run `backend` (min=max=1) | esqueleto |
| Frontend persona + prestamista | `frontend/` | Next.js 15 · TS · Tailwind · `jose` | Cloud Run `frontend` | esqueleto |
| IA | `backend/app/ia.py` | Claude API (`ANTHROPIC_MODEL`, default `claude-sonnet-5-5`) | — | planificado (Task 7) |

## URLs

| Servicio | URL |
|---|---|
| backend | se completa en Task 8a |
| frontend | se completa en Task 8a |

## Variables de entorno

| Servicio | Variable | Origen |
|---|---|---|
| backend | `SIGNING_KEY_PEM`, `ANTHROPIC_API_KEY` | Secret Manager |
| backend | `ISSUER_URL`, `FRONTEND_ORIGIN`, `ANTHROPIC_MODEL`, `DB_PATH` | env de Cloud Run |
| frontend | `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_TRUSTED_ISSUERS` | build args |

## Contrato de API

Fuente de verdad: el código (`backend/app/modelos.py`, `frontend/src/lib/tipos.ts`) y `/docs` de FastAPI. Lista inicial de rutas: plan, Task 0.

Implementadas (backend):

| Ruta | Task |
|---|---|
| `GET /health` | 0 |
| `GET /personas`, `GET /personas/{id}/hechos` | 3 |
| `POST /constancias`, `POST /constancias/{jti}/revocar`, `GET /constancias/{jti}/estado`, `GET /.well-known/jwks.json` | 4 |

## Desvíos respecto del diseño

_(Ninguno todavía. Formato: `- AAAA-MM-DD · qué cambió · por qué · PR #n`)_
