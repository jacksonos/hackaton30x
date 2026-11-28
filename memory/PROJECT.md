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

**Exploración.** No hay MVP elegido ni stack decidido. No crear tareas de implementación hasta resolver las decisiones pendientes (issue #1).

Propuesta en discusión (`PROPOSAL`, brainstorming 2026-11-27):
- **Primer envío para quien nunca tuvo banco** (encaja con «Tu primera vez»): onboarding por voz, costo/tiempo explicados vs. canal informal, y «Pacto de Ulises» como capa de seguridad (reglas de protección que la persona define en calma; un motor determinista aplica esperas/avisos).
  - Tensión abierta: el brief pide «seguridad **sin fricción**»; el pacto agrega fricción (esperas). Resolver antes de elegir.
- Alternativa: «Retiro justo» (anti-pasamanos: retirar a moneda local solo lo necesario para obligaciones).
- Descartadas tras crítica: Contra-guion, Rayos X de comisiones, Remesa explicada al receptor.

## Fechas

| Fecha | Qué | Estado |
|---|---|---|
| 2026-12-01 (mar) | Cierre reto extra «Construye en Público» (posts al WhatsApp oficial) | `SOURCE`, confirmar |
| ? | Entrega de pitch/demo/repo | `UNKNOWN` |

## Verificado con el brief oficial

- Rúbrica y pesos (coinciden con `docs/source/`).
- Prohibido: datos reales de usuarios, evadir controles regulatorios, agentes operando solos con la plata.
- belotag: registrarlo en «Equipos» si se tiene cuenta (no se indica que sea requisito).

## Pendiente de verificación con organizadores

- ¿Se puede usar belo MCP v1? El brief no lo menciona; solo habla de datos simulados o servicios públicos.
- ¿Una espera/bloqueo definido por la propia persona cuenta como «agente operando la plata»? (relevante para Pacto de Ulises).
- Fecha y formato de entrega de pitch/demo.

## Discrepancias

- `docs/source/contexto_de_negocio...` §5.1 menciona belotag como requisito de acceso a MCP; el brief solo pide registrarlo «si tienes cuenta» y no menciona MCP. Prevalece el brief.
