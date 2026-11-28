# hackaton30x

Proyecto del equipo para la hackatón de **belo** — track **Plata sin fronteras**.

**Historial sin fronteras:** una persona migrante sin historial bancario convierte su historial de remesas en belo en una constancia verificable, firmada y controlada por ella, para pedir un microcrédito a un prestamista externo. Datos simulados.

## Empezar

```bash
git clone https://github.com/jacksonos/hackaton30x.git
```

1. Leer `AGENTS.md` (reglas del equipo y del track; lo usan Codex y Claude Code).
2. Leer `memory/PROJECT.md` (estado actual) y `memory/DECISIONS.md`.
3. Implementar: tomar tu issue de carril (#4 Task 0 en equipo → #5/#6/#7 → #8 ensayo) y seguir el plan en `docs/superpowers/plans/`.

## Estructura

```
AGENTS.md          reglas comunes para personas y agentes
CLAUDE.md          importa AGENTS.md + brief + memoria (Claude Code)
docs/source/       brief oficial + contexto fuente — no editar
docs/superpowers/  diseño aprobado (specs/) y plan de implementación (plans/)
memory/
  PROJECT.md       estado actual, fechas, pendientes de verificar
  DECISIONS.md     decisiones del equipo (append-only)
  ARCHITECTURE.md  arquitectura viva y desvíos del diseño
backend/           FastAPI (se crea en Task 0)
frontend/          Next.js (se crea en Task 0)
```

Tareas y bugs → GitHub Issues. Cambios → rama + PR a `main`.
