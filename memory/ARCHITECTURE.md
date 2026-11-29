# Arquitectura (as-built)

Mapa de lo que **realmente existe** en el repo. El diseño original está en `docs/superpowers/specs/2026-11-27-historial-sin-fronteras-design.md` §6 (no se reescribe); este archivo registra el estado vivo.

**Regla:** todo PR que cambie carpetas, servicios, endpoints, variables de entorno o se desvíe del diseño actualiza este archivo **en el mismo PR**, solo en la sección que toca (para evitar conflictos entre devs).

## Componentes

| Componente | Carpeta | Tecnología | Deploy | Estado |
|---|---|---|---|---|
| Backend «belo» simulado | `backend/` | FastAPI · Python 3.12 · PyJWT (EdDSA) · SQLite | Cloud Run `backend` (min=max=1) | implementado local (Tasks 1–4, 7); sin deploy |
| Frontend persona + prestamista | `frontend/` | Next.js 15 · TS · Tailwind · `jose` | Cloud Run `frontend` | implementado local (Tasks 5, 6, 9); sin deploy |
| IA | `backend/app/ia.py` | Claude API, Groq u OpenRouter (D-004); `ANTHROPIC_MODEL` default `claude-sonnet-5-5` | — | implementado (Task 7); con fallback si falta `ANTHROPIC_API_KEY`; probado solo con cliente falso |
| Video del pitch | `pitch/` | Playwright 1.55 (graba la app real) · Remotion 4 (montaje) | — (render local → `pitch/out/pitch.mp4`) | implementado; falta voz en off |

## URLs

| Servicio | URL |
|---|---|
| backend | se completa en Task 8a |
| frontend | se completa en Task 8a |

## Variables de entorno

| Servicio | Variable | Origen |
|---|---|---|
| backend | `SIGNING_KEY_PEM`, `ANTHROPIC_API_KEY` \| `GROQ_API_KEY` \| `OPENROUTER_API_KEY` (la primera presente) | Secret Manager |
| backend | `ISSUER_URL`, `FRONTEND_ORIGIN`, `ANTHROPIC_MODEL`, `GROQ_MODEL`, `OPENROUTER_MODEL`, `DB_PATH` | env de Cloud Run |
| frontend | `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_TRUSTED_ISSUERS` | build args |

## Contrato de API

Fuente de verdad: el código (`backend/app/modelos.py`, `frontend/src/lib/tipos.ts`) y `/docs` de FastAPI. Lista inicial de rutas: plan, Task 0.

Implementadas (backend):

| Ruta | Task |
|---|---|
| `GET /health` | 0 |
| `GET /personas`, `GET /personas/{id}/hechos` | 3 |
| `POST /constancias`, `POST /constancias/{jti}/revocar`, `GET /constancias/{jti}/estado`, `GET /.well-known/jwks.json` | 4 |
| `POST /personas/{id}/coach`, `POST /personas/{id}/seleccion` | 7 |
| `POST /personas/{id}/privacidad` (IA: qué revela la selección), `GET /personas/{id}/constancias` (con verificaciones), `GET /personas/{id}/actividad` (envíos por mes) | mejoras |

Vistas (frontend):

| Ruta | Qué | Task |
|---|---|---|
| `/` | Home simulado de la app (persona = primera de `GET /personas`); tarjeta y atajo «Mi historial» | UI belo |
| `/atajos?persona=` | Hoja de atajos simulada; «Mi historial» en «Cruzar fronteras» | UI belo |
| `/intro?persona=` | Presentación de la función (estilo «Request your card») | UI belo |
| `/historial?persona=` | Hechos + coach | 9 |
| `/compartir?persona=` | Selección, vista previa, emisión, QR, revocar | 9 |
| `/constancias?persona=` | Mis constancias: estado, quién verificó y cuándo, revocar | mejoras |
| `/verificar#<jws>` | Vista del prestamista: verifica firma en el navegador, estado y pre-aprobación simulada | 5, 6 |

Backend: `app/{main,modelos,personas,hechos,constancias,ia}.py`; datos en `data/personas/`; tests con `pytest` (clave de firma efímera en `tests/conftest.py`). Frontend: piezas visuales estilo belo en `src/components/belo.tsx`; lógica pura en `src/lib/` (`verificar`, `preaprobacion`, `formato`, `api`, `tipos`), probada con `vitest`.

## Desvíos respecto del diseño

_Formato: `- AAAA-MM-DD · qué cambió · por qué · PR #n`_

- 2026-11-28 · `/verificar` guarda en memoria el JWKS tras la primera descarga · sin eso, una caída del emisor daba rojo en vez del amarillo «no verificado» del diseño §6.4 · rama `feat/historial-sin-fronteras`
- 2026-11-28 · Si el JWKS no se puede descargar la firma sale `invalida`; una constancia vencida no consulta el estado; `tipo` distinto o sin `jti` ⇒ `malformada` · el plan no lo define · ídem
- 2026-11-28 · Vista previa de `/compartir` muestra solo el nombre del titular · el contrato `GET /personas` no expone el documento (aparece en la constancia emitida) · ídem
- 2026-11-28 · `saldo_promedio_usd` = promedio del saldo sobre todas las transacciones · el plan no lo define · ídem
- 2026-11-28 · Frontend solo en tema claro · los paneles de color no eran legibles en modo oscuro · ídem
- 2026-11-28 · Datos de Rosa: el ingreso mensual cae el día 20 (el de sep-2025 el mismo día del primer envío) · evita saldo negativo · ídem
- 2026-11-28 · IA: timeout 8 s sin reintentos; texto libre cortado a 500 caracteres · demo no debe colgarse · ídem
- 2026-11-29 · Vistas de la persona con el lenguaje visual de la app de belo (oscuro, acento menta) y entrada desde un Home y una hoja de atajos simulados; se quita el selector de persona · la función se presenta como integrable en la app; reemplaza «solo tema claro» (el prestamista sigue en claro) · rama `feat/belo-ui`
- 2026-11-29 · La constancia se muestra como documento formal (folio derivado del `jti`, «A quien corresponda», QR) igual para la persona y la entidad, con «Descargar PDF» vía impresión del navegador; `/verificar` solo muestra el documento si la firma es válida · el diseño la trataba como constancia en papel y la UI no lo transmitía; un documento con aspecto oficial no debe mostrarse si la firma falla · rama `feat/belo-ui`
- 2026-11-29 · IA también por Groq u OpenRouter (modelos gratuitos) con un adaptador compatible con OpenAI en `ia.py`; prioridad Anthropic > Groq > OpenRouter; timeout 15 s para estos · el equipo no cuenta con API key de Anthropic (D-004) · rama `feat/openrouter`
- 2026-11-29 · Cada `GET /constancias/{jti}/estado` se registra como verificación (tabla `verificaciones`) y la persona lo ve en `/constancias` y como aviso en vivo; la tabla `constancias` suma `iat` y `hechos` · el diseño no daba a la persona visibilidad ni revocación fuera de la pantalla de emisión · rama `feat/mvp-mejoras`
- 2026-11-29 · Se implementa la «vista previa explicada» del diseño §6.2.3 como asesoría de privacidad con IA (`/privacidad`), con fallback determinista y sin enviar montos al LLM · rama `feat/mvp-mejoras`
