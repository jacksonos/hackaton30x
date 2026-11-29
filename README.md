<img src="docs/img/banner.svg" alt="Historial sin fronteras" width="100%">

Una persona migrante sin historial bancario convierte su historial de remesas en una constancia verificable, firmada y controlada por ella, para pedir un microcrédito a un prestamista externo. Proyecto del track *Plata sin fronteras* de la hackatón de belo. Todos los datos son simulados.

Python 3.12 · FastAPI · Next.js 15 · TypeScript · Firma Ed25519 (JWS) · Cloud Run

<p>
  <img src="docs/img/01-intro.jpg" alt="Introducción a la función" width="23%">
  <img src="docs/img/02-historial.jpg" alt="Historial de envíos de Rosa" width="23%">
  <img src="docs/img/04-constancias.jpg" alt="Constancias emitidas y verificaciones" width="23%">
  <img src="docs/img/03-verificar.jpg" alt="Vista del prestamista con la firma verificada" width="23%">
</p>

De izquierda a derecha: introducción, historial, constancias emitidas y la vista del prestamista, que verifica la firma en su propio navegador.

## El problema

Quien lleva años enviando plata a su familia, cobrando y ahorrando en belo no existe para un banco del país donde vive. Sin historial local no hay crédito, y esa historia financiera no sirve fuera de la app.

## Qué hace

Convierte esa actividad en una constancia de hechos, firmada por belo y controlada por la persona.

- Elige qué se muestra: por ejemplo, que paga puntual sin revelar los montos.
- El prestamista comprueba la firma por su cuenta; cualquier cambio en un dato la invalida.
- Cada constancia vence a los 7 días.
- La persona puede revocarla en cualquier momento y el prestamista lo ve al reverificar.
- La persona ve quién verificó su constancia y cuándo.

No es un score. La constancia contiene solo hechos calculados de forma determinista, y la decisión de prestar es del prestamista.

## Flujo

```mermaid
sequenceDiagram
    autonumber
    actor R as Rosa
    participant B as Backend belo
    participant IA as IA (opcional)
    actor P as Prestamista

    R->>B: Pide su historial
    B-->>R: Hechos calculados
    R->>B: "Quiero mostrar que pago puntual, pero no cuánto mando"
    B->>IA: Texto y catálogo de ids, sin valores
    IA-->>B: Ids propuestos
    B-->>R: Selección validada y editable
    R->>B: Emitir constancia
    B-->>R: JWS firmado y QR
    R-->>P: Muestra el QR
    P->>B: Descarga la clave pública (JWKS)
    Note over P: Verifica la firma en su navegador
    P->>B: Consulta el estado
    B-->>P: vigente, vencida o revocada
```

Caso de prueba: Rosa, venezolana en Lima, lleva 14 meses en belo y envía unos USD 100 cada 15 días a su madre en Caracas. El prestamista de demostración (Cooperativa Andina, ficticia) aplica una regla rotulada como simulación: 12 meses o más y 90% o más de envíos puntuales da pre-aprobación hasta S/ 1.500.

## Garantías

- La firma es JWS con EdDSA (Ed25519). El backend firma y el navegador del prestamista verifica con `jose`, sin depender del servidor de la app.
- Solo se firman los hechos elegidos. Lo que no se elige no entra al token.
- El verificador acepta únicamente emisores de su lista de confianza, para que nadie firme con su propia clave y publique su propio JWKS.
- Si no se puede consultar la revocación, se muestra «estado no verificado» en amarillo, nunca el verde completo.
- El token viaja en el fragmento de la URL (`/verificar#...`), así que no llega al servidor del frontend.
- La IA solo propone ids de un catálogo cerrado, que se validan de forma determinista. Una inyección de prompt puede cambiar la selección, no inventar un hecho.
- Sin clave de IA, o si el proveedor falla, hay un respaldo determinista.

## Correr en local

Requisitos: Python 3.12 y Node 22.

```bash
git clone https://github.com/jacksonos/hackaton30x.git
cd hackaton30x
```

Backend, en <http://localhost:8000> (documentación interactiva en `/docs`):

```bash
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
export SIGNING_KEY_PEM="$(.venv/bin/python scripts/generar_clave.py)"   # clave de demo, solo en memoria
.venv/bin/uvicorn app.main:app --reload
```

Frontend, en <http://localhost:3000>:

```bash
cd frontend
npm install
npm run dev
```

Abre la app, entra a «Mi historial», elige qué compartir y emite la constancia. Abre el enlace del QR para ver la vista del prestamista.

No hace falta ninguna clave de IA para probarlo. Para usar IA real, exporta una de estas variables antes de arrancar el backend (se usa la primera presente): `ANTHROPIC_API_KEY`, `GROQ_API_KEY` u `OPENROUTER_API_KEY`. Hay un ejemplo en `backend/.env.example`.

Pruebas:

```bash
cd backend && .venv/bin/pytest                    # 48 pruebas
cd frontend && npm test && npm run lint && npm run build
```

## Arquitectura

```mermaid
flowchart LR
    subgraph FE["Frontend (Next.js)"]
      A["App de la persona<br/>/ /historial /compartir /constancias"]
      V["Vista del prestamista<br/>/verificar#jws"]
    end
    subgraph BE["Backend (FastAPI)"]
      H["Motor de hechos"]
      S["Firma, JWKS y revocación"]
      I["IA con respaldo"]
      D[("SQLite")]
    end
    LLM["Anthropic, Groq u OpenRouter"]
    A --> H
    A --> S
    A --> I
    I -.-> LLM
    S --- D
    V -->|JWKS y estado| S
```

| Pieza | Tecnología |
|---|---|
| Backend | FastAPI, Python 3.12, PyJWT (EdDSA), SQLite, httpx |
| Frontend | Next.js 15, React 19, TypeScript, Tailwind 4, `jose`, `qrcode.react` |
| IA | Anthropic, Groq u OpenRouter, con respaldo determinista |
| Pruebas | pytest (48) y vitest (17) |
| Deploy | Docker y Google Cloud Run |

<details>
<summary>Estructura del repositorio</summary>

```
backend/
  app/
    main.py           rutas HTTP y CORS
    hechos.py         motor de hechos determinista
    constancias.py    firma JWS, JWKS, estado y revocación
    ia.py             coach, selección y asesor de privacidad, con respaldo
    personas.py       carga de personas sintéticas
    modelos.py        contrato de API (pydantic)
  data/personas/      datos sintéticos de Rosa
  scripts/            generar_clave.py, generar_rosa.py
  tests/
frontend/
  src/app/            páginas: /, /intro, /historial, /compartir, /constancias, /verificar
  src/components/     piezas visuales estilo belo y constancia como documento (PDF)
  src/lib/            verificar, preaprobacion, formato, api, tipos
docs/
  DEPLOY.md           despliegue en Cloud Run
  source/             brief oficial y contexto (no editar)
  superpowers/        diseño aprobado y plan de implementación
memory/               estado, decisiones y arquitectura viva del equipo
```

</details>

## API

Documentación interactiva en `/docs` con el backend corriendo.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/personas`, `/personas/{id}/hechos` | Personas y hechos calculados |
| GET | `/personas/{id}/actividad` | Envíos por mes |
| POST | `/personas/{id}/coach` | Explica qué fortalece el historial |
| POST | `/personas/{id}/seleccion` | Texto libre a ids de hechos validados |
| POST | `/personas/{id}/privacidad` | Qué revelaría una selección |
| POST | `/constancias` | Emite la constancia firmada |
| GET | `/personas/{id}/constancias` | Constancias emitidas, con verificaciones |
| GET | `/constancias/{jti}/estado` | `vigente`, `vencida` o `revocada` |
| POST | `/constancias/{jti}/revocar` | Revoca la constancia |
| GET | `/.well-known/jwks.json` | Clave pública de verificación |

<details>
<summary>Variables de entorno</summary>

| Servicio | Variable | Uso |
|---|---|---|
| backend | `SIGNING_KEY_PEM` | Clave privada Ed25519. Obligatoria: sin ella el backend no arranca |
| backend | `ANTHROPIC_API_KEY`, `GROQ_API_KEY`, `OPENROUTER_API_KEY` | IA, opcional; se usa la primera presente |
| backend | `ISSUER_URL`, `FRONTEND_ORIGIN`, `DB_PATH` | Emisor, CORS y base SQLite |
| backend | `ANTHROPIC_MODEL`, `GROQ_MODEL`, `OPENROUTER_MODEL` | Modelo por proveedor |
| frontend | `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_TRUSTED_ISSUERS` | URL del backend y emisores de confianza |

Los secretos no se commitean: van en el entorno local o en Secret Manager.

</details>

## Deploy

Un servicio de Cloud Run por componente, cada uno con su Dockerfile. Los comandos están en [`docs/DEPLOY.md`](docs/DEPLOY.md). El backend corre con `min = max = 1` instancia: las revocaciones viven en una SQLite local y una sola instancia garantiza que todas las requests las vean.

## Reglas del track

Se cumplen las restricciones del [brief oficial](docs/source/brief_oficial_plata_sin_fronteras.md):

- Solo datos simulados, siempre rotulados.
- No se evaden controles regulatorios (KYC, AML, límites cambiarios).
- Ningún agente ni LLM mueve, convierte ni dispone de fondos.
- El LLM no es fuente de verdad ni motor de autorización: validación, reglas y permisos son deterministas.
- El flujo completo se muestra desde el punto de vista de la persona usuaria.

## Para el equipo

<details>
<summary>Cómo trabajamos</summary>

1. Leer [`AGENTS.md`](AGENTS.md): reglas del equipo y del track, que usan Codex y Claude Code.
2. Leer [`memory/PROJECT.md`](memory/PROJECT.md), [`memory/DECISIONS.md`](memory/DECISIONS.md) y [`memory/ARCHITECTURE.md`](memory/ARCHITECTURE.md).
3. Diseño y plan en [`docs/superpowers/`](docs/superpowers/).

- Ramas `tipo/descripcion-corta`; nada de commits directos a `main`; todo por PR.
- Conventional Commits en inglés: `feat(scope): add x`.
- Si un PR cambia carpetas, endpoints o variables de entorno, actualizar `memory/ARCHITECTURE.md` en el mismo PR.
- Nunca commitear secretos, tokens ni datos reales de usuarios.
- Tareas y bugs en GitHub Issues.

</details>
