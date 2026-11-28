# Estado del proyecto

_Actualizar al cerrar cada sesión de trabajo relevante. Mantener en ~1 página._

## Qué es

Proyecto del equipo para la hackatón de **belo**, track **Plata sin fronteras** (`TEAM_DECISION`, ver D-001).

> Construir una solución para mover, guardar y usar plata entre países de LATAM de forma más barata, rápida y segura, también para quien nunca tuvo banco.

Brief oficial: `docs/source/brief_oficial_plata_sin_fronteras.md`. Contexto de negocio y propuestas: resto de `docs/source/`.

## Entregable (`OFFICIALLY_VERIFIED`, brief §05)

- Pitch, demo y **repositorio público** (este repo).
- La demo muestra el flujo completo desde el punto de vista de la persona usuaria.
- Prototipo funcional con datos simulados o servicios públicos.
- Evaluación: 5 criterios, escala 1–5; top 10 del reto pasa a la final.

## Fase actual

**Diseño aprobado → plan de implementación.** MVP: **Historial sin fronteras** (D-002), stack FastAPI + Next.js en Cloud Run (D-003).
Diseño: `docs/superpowers/specs/2026-11-27-historial-sin-fronteras-design.md`.

Descartadas tras crítica e investigación (2026-11-27): Pacto de Ulises (contradice «seguridad sin fricción»), Ruta inteligente (obvia), Primer envío por voz (Félix Pago ya lo hace), Contra-guion, Rayos X de comisiones, Remesa explicada al receptor, Retiro justo.

## Fechas

| Fecha | Qué | Estado |
|---|---|---|
| 2026-12-01 (mar) | Cierre reto extra «Construye en Público» (posts al WhatsApp oficial) | `SOURCE`, confirmar |
| ≈2026-11-29 | Entrega de pitch/demo/repo (demo en vivo) | confirmar fecha exacta |

## Verificado con el brief oficial

- Rúbrica y pesos (coinciden con `docs/source/`).
- Prohibido: datos reales de usuarios, evadir controles regulatorios, agentes operando solos con la plata.
- belotag: registrarlo en «Equipos» si se tiene cuenta (no se indica que sea requisito).

## Pendiente de verificación con organizadores

- ¿Se puede usar belo MCP v1? El brief no lo menciona; solo habla de datos simulados o servicios públicos.
- Fecha y formato de entrega de pitch/demo.

## Discrepancias

- `docs/source/contexto_de_negocio...` §5.1 menciona belotag como requisito de acceso a MCP; el brief solo pide registrarlo «si tienes cuenta» y no menciona MCP. Prevalece el brief.
