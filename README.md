<p align="center">
  <img src="docs/img/banner.svg" alt="Historial sin fronteras" width="100%">
</p>

<p align="center">
  <b>Una persona migrante sin historial bancario convierte su historial de remesas en una constancia verificable, firmada y controlada por ella, para pedir un microcrédito.</b>
</p>

<p align="center">
  <a href="#-cómo-funciona">Cómo funciona</a> ·
  <a href="#-pruébalo-en-3-minutos">Pruébalo</a> ·
  <a href="#-arquitectura">Arquitectura</a> ·
  <a href="#-api">API</a> ·
  <a href="#-deploy">Deploy</a> ·
  <a href="#-para-el-equipo">Equipo</a>
</p>

<p align="center">
  <img alt="Hackatón belo" src="https://img.shields.io/badge/Hackat%C3%B3n-belo-6C5CE7?style=flat-square">
  <img alt="Track" src="https://img.shields.io/badge/track-Plata%20sin%20fronteras-4ADE9A?style=flat-square&labelColor=1f2937">
  <img alt="Datos simulados" src="https://img.shields.io/badge/datos-100%25%20simulados-F5C518?style=flat-square&labelColor=1f2937">
  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Ed25519" src="https://img.shields.io/badge/firma-Ed25519%20(JWS)-0EA5E9?style=flat-square&labelColor=1f2937">
  <img alt="Tests" src="https://img.shields.io/badge/tests-48%20pytest%20%C2%B7%2017%20vitest-22C55E?style=flat-square&labelColor=1f2937">
</p>

<br>

<p align="center">
  <img src="docs/img/01-intro.jpg" alt="Introducción" width="19%">
  <img src="docs/img/02-historial.jpg" alt="Mi historial" width="19%">
  <img src="docs/img/04-constancias.jpg" alt="Mis constancias" width="19%">
  <img src="docs/img/03-verificar.jpg" alt="Vista del prestamista" width="19%">
</p>

<p align="center"><sub>La app de la persona (intro, historial, constancias) y la vista del prestamista, que verifica la firma en su propio navegador.</sub></p>

---

## 💡 El problema

Una persona migrante puede llevar años mandando plata a su familia, cobrando y ahorrando… y aun así, **para un banco del país donde vive no existe**: sin historial local no hay crédito. Hoy esa historia financiera no le sirve de nada fuera de la app.

## ✨ La idea

**Historial sin fronteras** convierte esa actividad en una **constancia de hechos**, firmada por belo y controlada por la persona:

| | |
|---|---|
| 🙈 **Tú decides qué se ve** | Compartes solo los datos que eliges: por ejemplo, que pagas puntual, **sin los montos**. |
| ✍️ **Firmada por belo** | El prestamista comprueba la firma por su cuenta; si alguien cambió un solo dato, se detecta. |
| ⏳ **Con vencimiento** | Cada constancia dura 7 días. |
| ↩️ **Revocable** | La anulas con un toque y el prestamista lo ve al reverificar. |
| 👀 **Transparente** | Ves quién verificó tu constancia y cuándo. |

> **No es un score.** La constancia solo contiene hechos calculados de forma determinista. La decisión de prestar es del prestamista.

## 🎬 Cómo funciona

```mermaid
sequenceDiagram
    autonumber
    actor R as Rosa (persona)
    participant B as Backend belo
    participant IA as IA (opcional)
    actor P as Prestamista

    R->>B: Pide su historial
    B-->>R: Hechos calculados (14 meses, 28 envíos, 100% puntual…)
    R->>B: «Quiero mostrar que pago puntual, pero no cuánto mando»
    B->>IA: Texto + catálogo de ids (sin valores)
    IA-->>B: Ids propuestos
    B-->>R: Selección validada, editable
    R->>B: Emitir constancia
    B-->>R: JWS firmado (Ed25519) → QR
    R-->>P: Muestra el QR
    P->>B: Descarga la clave pública (JWKS)
    Note over P: Verifica la firma en su navegador
    P->>B: ¿Sigue vigente?
    B-->>P: vigente · vencida · revocada
```

**Un caso de prueba:** Rosa, venezolana en Lima, lleva 14 meses usando belo. Envía ~USD 100 cada 15 días a su madre en Caracas. El prestamista de demostración (*Cooperativa Andina*, ficticia) aplica una regla simple y rotulada como simulación: **≥ 12 meses y ≥ 90% de envíos puntuales → pre-aprobado hasta S/ 1.500**.

## 🔐 Qué la hace confiable

- **Firma real de punta a punta.** JWS con EdDSA (Ed25519). El backend firma; el navegador del prestamista verifica con `jose`. No hay que confiar en el servidor de la app.
- **Divulgación selectiva.** belo firma *solo* los hechos elegidos: lo que no se elige nunca entra al token.
- **Emisores de confianza.** El verificador solo acepta emisores de su lista; nadie puede firmar con su propia clave y publicar su propio JWKS.
- **Sin falsa tranquilidad.** Si no se puede consultar la revocación, se muestra amarillo («estado no verificado»), nunca el verde completo.
- **El token viaja en el fragmento de la URL** (`/verificar#…`): no llega al servidor del frontend.
- **La IA nunca escribe lo firmado.** Solo propone ids de un catálogo cerrado, que se validan de forma determinista. Con prompt injection, lo peor que puede pasar es una selección distinta, nunca un hecho inventado.
- **Sin IA también funciona.** Sin clave de proveedor, o si falla, hay respaldo determinista.

## 🚀 Pruébalo en 3 minutos

**Requisitos:** Python 3.12 y Node 22.

```bash
git clone https://github.com/jacksonos/hackaton30x.git
cd hackaton30x
```

**1. Backend** → <http://localhost:8000> (docs interactivas en `/docs`)

```bash
cd backend
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
export SIGNING_KEY_PEM="$(.venv/bin/python scripts/generar_clave.py)"   # clave de demo, solo en memoria
.venv/bin/uvicorn app.main:app --reload
```

**2. Frontend** → <http://localhost:3000>

```bash
cd frontend
npm install
npm run dev
```

Abre <http://localhost:3000>, entra a «Mi historial», elige qué compartir y emite la constancia. Escanea el QR (o abre el enlace) para ver la vista del prestamista.

> 💡 No hace falta ninguna clave de IA para probarlo. Si quieres IA real, exporta **una** de estas variables antes de arrancar el backend (se usa la primera presente; ver `backend/.env.example`): `ANTHROPIC_API_KEY` › `GROQ_API_KEY` › `OPENROUTER_API_KEY`.

**Tests**

```bash
cd backend  && .venv/bin/pytest                  # 48 pruebas
cd frontend && npm test && npm run lint && npm run build
```

## 🧱 Arquitectura

```mermaid
flowchart LR
    subgraph FE["Frontend · Next.js 15"]
      A["App de la persona<br/>/ · /historial · /compartir · /constancias"]
      V["Vista del prestamista<br/>/verificar#jws"]
    end
    subgraph BE["Backend · FastAPI"]
      H["Motor de hechos<br/>(determinista)"]
      S["Firma + JWKS<br/>+ revocación"]
      I["IA con respaldo"]
      D[("SQLite<br/>constancias")]
    end
    LLM["Anthropic · Groq · OpenRouter"]
    A -->|REST| H
    A -->|REST| S
    A -->|REST| I
    I -.->|opcional| LLM
    S --- D
    V -->|JWKS + estado| S
```

| Pieza | Tecnología |
|---|---|
| Backend | FastAPI · Python 3.12 · PyJWT (EdDSA) · SQLite · httpx |
| Frontend | Next.js 15 · React 19 · TypeScript · Tailwind 4 · `jose` · `qrcode.react` |
| IA | Anthropic, Groq u OpenRouter, con respaldo determinista |
| Pruebas | pytest (48) · vitest (17) |
| Deploy | Docker · Google Cloud Run |

<details>
<summary><b>📁 Estructura del repositorio</b></summary>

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
  src/lib/            verificar, preaprobacion, formato, api, tipos (lógica pura, con tests)
docs/
  DEPLOY.md           despliegue en Cloud Run
  source/             brief oficial y contexto — no editar
  superpowers/        diseño aprobado y plan de implementación
memory/               estado, decisiones y arquitectura viva del equipo
```

</details>

## 📡 API

Documentación interactiva en `/docs` (Swagger de FastAPI) con el backend corriendo.

| Método | Ruta | Qué hace |
|---|---|---|
| `GET` | `/personas` · `/personas/{id}/hechos` | Personas y hechos calculados |
| `GET` | `/personas/{id}/actividad` | Envíos por mes |
| `POST` | `/personas/{id}/coach` | Explica qué fortalece el historial |
| `POST` | `/personas/{id}/seleccion` | Texto libre → ids de hechos (validados) |
| `POST` | `/personas/{id}/privacidad` | Qué revelaría una selección |
| `POST` | `/constancias` | Emite la constancia firmada |
| `GET` | `/personas/{id}/constancias` | Constancias emitidas, con verificaciones |
| `GET` | `/constancias/{jti}/estado` | `vigente` · `vencida` · `revocada` |
| `POST` | `/constancias/{jti}/revocar` | Revoca la constancia |
| `GET` | `/.well-known/jwks.json` | Clave pública de verificación |

<details>
<summary><b>⚙️ Variables de entorno</b></summary>

| Servicio | Variable | Para qué |
|---|---|---|
| backend | `SIGNING_KEY_PEM` | Clave privada Ed25519 (obligatoria; el backend no arranca sin ella) |
| backend | `ANTHROPIC_API_KEY` · `GROQ_API_KEY` · `OPENROUTER_API_KEY` | IA (opcional; se usa la primera presente) |
| backend | `ISSUER_URL` · `FRONTEND_ORIGIN` · `DB_PATH` | Emisor, CORS y base SQLite |
| backend | `ANTHROPIC_MODEL` · `GROQ_MODEL` · `OPENROUTER_MODEL` | Modelo por proveedor |
| frontend | `NEXT_PUBLIC_API_URL` · `NEXT_PUBLIC_TRUSTED_ISSUERS` | URL del backend y emisores de confianza |

Los secretos **nunca** se commitean: van en `.env` local (ignorado por git) o en Secret Manager.

</details>

## ☁️ Deploy

Un servicio de Cloud Run por componente (`backend` y `frontend`), cada uno con su Dockerfile. Los comandos exactos están en [`docs/DEPLOY.md`](docs/DEPLOY.md).

> El backend corre con `min = max = 1` instancia: las revocaciones viven en una SQLite local, y una sola instancia garantiza que todas las requests las vean.

## 🛡️ Reglas del track

Cumple las restricciones del [brief oficial](docs/source/brief_oficial_plata_sin_fronteras.md):

- ✅ Solo datos **simulados**, siempre rotulados («Datos simulados para demo»).
- ✅ No evade controles regulatorios (KYC, AML, límites cambiarios).
- ✅ Ningún agente ni LLM mueve, convierte ni dispone de fondos.
- ✅ El LLM no es fuente de verdad ni motor de autorización: validación, reglas y permisos son deterministas.
- ✅ El flujo completo se muestra desde el punto de vista de la persona usuaria.

## 👥 Para el equipo

<details>
<summary><b>Cómo trabajamos</b></summary>

1. Leer [`AGENTS.md`](AGENTS.md): reglas del equipo y del track (lo usan Codex y Claude Code).
2. Leer [`memory/PROJECT.md`](memory/PROJECT.md) (estado), [`memory/DECISIONS.md`](memory/DECISIONS.md) y [`memory/ARCHITECTURE.md`](memory/ARCHITECTURE.md).
3. Diseño y plan: [`docs/superpowers/`](docs/superpowers/).

- Ramas `tipo/descripcion-corta`; nada de commits directos a `main`; todo por PR.
- Conventional Commits en inglés: `feat(scope): add x`.
- Si un PR cambia carpetas, endpoints o variables de entorno, actualiza `memory/ARCHITECTURE.md` en el mismo PR.
- Nunca commitear secretos, tokens ni datos reales de usuarios.
- Tareas y bugs → GitHub Issues.

</details>

---

<p align="center"><sub>Hecho para la hackatón de <b>belo</b> · Track <b>Plata sin fronteras</b> · Todos los datos son simulados</sub></p>
