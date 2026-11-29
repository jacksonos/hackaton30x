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

**Implementación** (desde 2026-11-27). MVP: **Historial sin fronteras** (D-002), stack FastAPI + Next.js en Cloud Run (D-003).
- Diseño: `docs/superpowers/specs/2026-11-27-historial-sin-fronteras-design.md`
- Plan: `docs/superpowers/plans/2026-11-27-historial-sin-fronteras.md`
- Trabajo: issues #4 (Task 0, en equipo) → #5 Dev 1 · #6 Dev 2 · #7 Dev 3 → #8 ensayo de demo.
- Avance (2026-11-29, todo en `main`, PRs #10–#16): Tasks **0–7 y 9 hechas**, más UI estilo app de belo, constancia formal con PDF, IA con Groq/OpenRouter (D-004), asesoría de privacidad con IA, «Mis constancias» con verificaciones y aviso en vivo, línea de tiempo. pytest 48, vitest 17. Imágenes Docker de `main` probadas de punta a punta. Video del pitch (2 min, voz Sol, música CC BY) en `pitch/` → render local `pitch/out/pitch.mp4` (no se commitea).
- **Siguiente:** deploy en Cloud Run (#6) a cargo de un colega, siguiendo `docs/DEPLOY.md` (requiere proyecto GCP con facturación + key de Groq). Luego Task 10 (#8): ensayo con celular ajeno.
- Sin verificar: deploy; escaneo del QR desde celular real (en local se verificó con navegador headless).
- Repo **privado**: el brief §05 pide repositorio público (pendiente de decisión del equipo).
- Arquitectura viva: `memory/ARCHITECTURE.md`.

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

- Fecha exacta de entrega (formato ya conocido: demo en vivo).

## Resuelto

- belo MCP v1: no se usa en el MVP (D-002); el brief no lo menciona y solo admite datos simulados o servicios públicos.

## Discrepancias

- `docs/source/contexto_de_negocio...` §5.1 menciona belotag como requisito de acceso a MCP; el brief solo pide registrarlo «si tienes cuenta» y no menciona MCP. Prevalece el brief.
