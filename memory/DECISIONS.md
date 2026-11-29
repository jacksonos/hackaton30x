# Decisiones del equipo

Append-only. Solo decisiones acordadas explícitamente (`TEAM_DECISION`). Para revertir una, agregar una nueva que la reemplace.

Formato:

```
## D-NNN — Título
- Fecha: AAAA-MM-DD
- Decidido por: quién / cómo (reunión, chat…)
- Decisión: …
- Motivo: …
- Reemplaza: D-xxx (si aplica)
```

---

## D-001 — Track: Plata sin fronteras
- Fecha: 2026-11 (registrado 2026-11-27)
- Decidido por: equipo (registrado en `docs/source/`)
- Decisión: participar en el track **Plata sin fronteras**; no se reconsidera Banca Agéntica.
- Motivo: ver `docs/source/contexto_de_negocio_y_arquitectura_de_belo.md` §0 y §6.1.

## D-002 — MVP: Historial sin fronteras
- Fecha: 2026-11-27
- Decidido por: Michel (sesión de brainstorming con investigación; ratificar con el equipo)
- Decisión: construir «Historial sin fronteras»: constancia verificable, firmada por belo y controlada por la persona, con hechos de su historial de remesas, para presentar a un prestamista externo. No es un score.
- Motivo: mejor equilibrio impacto/innovación frente a la rúbrica; idea «Finanzas para quien no tiene banco» del brief; Ruta inteligente descartada por obvia, Pacto de Ulises por contradecir «seguridad sin fricción». Diseño: `docs/superpowers/specs/2026-11-27-historial-sin-fronteras-design.md`.
- Reemplaza: propuestas en exploración de `memory/PROJECT.md`.

## D-003 — Stack y deploy
- Fecha: 2026-11-27
- Decidido por: Michel (ratificar con el equipo)
- Decisión: backend FastAPI (Python 3.12) + frontend Next.js; constancia JWS Ed25519; Claude API para la IA; deploy en GCP Cloud Run. Demo en vivo.
- Motivo: separa trabajo backend/frontend entre 3 devs; firma real verificable de punta a punta en 2 días.

## D-004 — Proveedores de IA gratuitos
- Fecha: 2026-11-29
- Decidido por: Michel (sesión con Claude Code; ratificar con el equipo)
- Decisión: además de la Claude API, el backend acepta Groq y OpenRouter (modelos gratuitos) por variable de entorno. Prioridad: Anthropic > Groq > OpenRouter; sin clave, fallback determinista.
- Motivo: no se cuenta con API key de Anthropic; la demo necesita IA real para el paso de selección en lenguaje natural.
- Reemplaza: D-003 solo en «Claude API para la IA» (el resto de D-003 sigue vigente).
