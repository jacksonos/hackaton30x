# Reglas del equipo — hackatón belo · Plata sin fronteras

Archivo común para Codex (lee `AGENTS.md`) y Claude Code (lo importa desde `CLAUDE.md`).
Editar solo aquí; no duplicar reglas en otros archivos.

## Al iniciar cada sesión

1. Leer `docs/source/brief_oficial_plata_sin_fronteras.md` (**brief oficial**: reto, alcance, entregable, rúbrica).
2. Leer `memory/PROJECT.md` (estado actual), `memory/DECISIONS.md` (decisiones aprobadas) y `memory/ARCHITECTURE.md` (lo que existe hoy).
3. Para implementar: diseño `docs/superpowers/specs/2026-11-27-historial-sin-fronteras-design.md` y plan `docs/superpowers/plans/2026-11-27-historial-sin-fronteras.md` (tu tarea, por número).
4. Contexto de negocio solo si hace falta: `docs/source/contexto_de_negocio_y_arquitectura_de_belo.md`. La exploración de propuestas (`docs/source/propuestas_…`) es histórica: el MVP ya está decidido (D-002).

## Precedencia

Brief oficial (`docs/source/brief_oficial_plata_sin_fronteras.md`) y reglas de organizadores > `memory/DECISIONS.md` > `docs/source/` > propuestas e inferencias.
Ante contradicción: registrarla en `memory/PROJECT.md` (sección Discrepancias) y pedir aclaración; no resolverla por cuenta propia.

## Restricciones del track (no negociables)

Confirmadas por el brief oficial §04 (`OFFICIALLY_VERIFIED`), salvo las marcadas como criterio conservador del equipo.

- Solo datos **simulados o de servicios públicos**. Prohibido usar datos reales de usuarios.
- Prohibido proponer soluciones que evadan controles regulatorios (KYC, AML, límites cambiarios, etc.).
- Nada que dependa de agentes operando solos con la plata de la persona (eso es Banca agéntica): ningún agente/LLM transfiere, convierte, retira, asigna ni dispone de fondos.
- El LLM no invoca herramientas MCP de escritura o ejecución financiera (transferencias, conversiones, congelar/descongelar tarjeta, gestión de activos).
- Separar siempre: consultar · explicar/recomendar · simular · pedir acción al usuario · ejecutar. Lo último queda fuera.
- Que una herramienta MCP exista no implica que esté permitida (el brief no menciona MCP; criterio conservador).
- El LLM no es fuente de verdad ni motor de autorización: validación de datos, reglas y permisos es determinista.
- La demo muestra el flujo completo **desde el punto de vista de la persona usuaria** (§05).
- Datos sintéticos siempre rotulados como tales. No afirmar que una operación se ejecutó si fue simulada.
- No usar cifras de belo (usuarios, TPV, rendimientos) en pitch/UI sin verificarlas.

## Clasificación del conocimiento

Toda afirmación que se registre en `memory/` lleva una etiqueta:

| Etiqueta | Significado |
|---|---|
| `SOURCE` | Aparece en `docs/source/` |
| `OFFICIALLY_VERIFIED` | Contrastada con brief/canal oficial (incluir referencia) |
| `TEAM_DECISION` | Acordada explícitamente por el equipo |
| `PROPOSAL` | Idea no aprobada |
| `INFERENCE` | Conclusión derivada |
| `UNKNOWN` | No se sabe todavía |

No elevar una etiqueta (p. ej. `PROPOSAL` → `TEAM_DECISION`) sin evidencia. No inferir consenso de comentarios individuales.

## Memoria compartida

| Qué | Dónde |
|---|---|
| Contexto fuente (inmutable, no editar) | `docs/source/` |
| Estado actual, verificaciones, discrepancias | `memory/PROJECT.md` |
| Arquitectura viva (as-built) y desvíos del diseño | `memory/ARCHITECTURE.md` |
| Diseño aprobado y plan (no se reescriben; los desvíos van a ARCHITECTURE) | `docs/superpowers/` |
| Decisiones del equipo (append-only, con fecha y autor) | `memory/DECISIONS.md` |
| Tareas, bugs, preguntas abiertas | GitHub Issues |
| Historial de cambios | `git log` |

No crear otros archivos en `memory/` sin acordarlo: cada dato tiene un solo lugar.

## Git

- Ramas `tipo/descripcion-corta` (p. ej. `feat/simulador-envio`). Nada de commits directos a `main`; todo por PR.
- Conventional Commits en inglés: `feat(scope): add x`.
- Si el PR cambia carpetas, servicios, endpoints o env vars, actualiza `memory/ARCHITECTURE.md` en el mismo PR.
- `git add <ruta>` explícito; nunca `git add -A` / `git add .`.
- Nunca commitear secretos, tokens, `belotag` personales ni datos reales de usuarios.
