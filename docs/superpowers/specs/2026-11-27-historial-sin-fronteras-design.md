# Historial sin fronteras — Diseño

- Fecha: 2026-11-27
- Track: Plata sin fronteras (belo). Brief: `docs/source/brief_oficial_plata_sin_fronteras.md`
- Entrega: en 2 días (≈2026-11-29, confirmar fecha exacta). **Demo en vivo**; el jurado puede escanear el QR con su celular.
- Recursos: GCP (deploy), Claude API (con crédito), Lovable y «sol ai plus» (opcionales, no evaluados en este diseño).
- Estado: diseño para aprobación. Idea y enfoque B elegidos por Michel en sesión de brainstorming 2026-11-27; al aprobarse se registran como D-002/D-003 en `memory/DECISIONS.md` y se actualiza `memory/PROJECT.md`. Plazo: 2 días, 3 devs full stack (Python/.NET/JS), trabajo AI-first.

## 1. Intención y porqué

Un migrante sin historial bancario en el país donde vive **sí tiene historia financiera**: lleva meses mandando plata a su familia, cobrando y ahorrando en belo. Hoy esa historia no le sirve para nada fuera de la app.

**Historial sin fronteras** convierte esa actividad en una **constancia verificable de hechos**, firmada criptográficamente por belo y controlada por la persona, que puede presentar a un **prestamista externo** en su país de residencia para pedir un microcrédito.

- Encaja con la idea del brief «Finanzas para quien no tiene banco: ayudar a alguien sin historial bancario a … pedir un crédito».
- Evidencia del problema (investigación 2026-11-27, cifras a citar con cautela): en Colombia solo 8,3% de migrantes accede a crédito (Asobancaria vía VOA); sistemas bancarios que no reconocían el PPT; datos alternativos suben aprobación de personas sin historial de 15% a 31–47% (Northwestern 2025).
- Valor para belo: el historial solo crece con actividad dentro de belo → retención (anti-«pasamanos»); alineado con «a futuro, crédito» (`docs/source/contexto…` §4.1).
- Diferenciación: Félix Pago ya hace remesas por chat con IA; nadie en la región está mostrando historia de remesas como credencial portable controlada por el usuario.

## 2. Persona y escenario de demo

- **Persona:** Rosa (nombre provisorio), venezolana en Lima, sin cuenta en banco peruano. Usa belo desde hace 14 meses: envía ~USD 100 cada ~15 días a su madre en Caracas, recibe ingresos de trabajos informales/freelance.
- **Prestamista:** «Cooperativa Andina» (ficticia, rotulada como tal), en Lima.
- Todos los datos son **sintéticos y rotulados** en la UI («Datos simulados para demo»). Prohibido usar datos reales (brief §04).

## 3. Objetivos, no-objetivos y anti-objetivos

**Objetivos**
1. Rosa ve su historial resumido en hechos comprensibles y recibe una explicación de qué lo fortalece.
2. Rosa elige en lenguaje natural qué compartir («mostrá que pago puntual, no los montos»), revisa la selección y la confirma.
3. belo emite una constancia firmada (Ed25519) solo con los hechos elegidos; Rosa obtiene un QR/link, con vencimiento y revocable.
4. El prestamista escanea el QR y **verifica la firma de forma independiente** (en su navegador, contra la clave pública publicada por belo), ve los hechos y el estado (vigente/vencida/revocada).
5. El prestamista ve una **pre-aprobación simulada** según su propia regla.
6. La demo completa funciona de punta a punta aunque el LLM falle (fallbacks).

**No-objetivos (fuera del MVP)**
- Integración con belo real o MCP (el brief no lo menciona; solo datos simulados).
- Score crediticio o predicción de pago.
- Otorgar crédito real, KYC real, autenticación real (selector de persona basta).
- Estándares W3C VC / SD-JWT VC (se mencionan en el pitch como camino a producción).
- App móvil nativa, multi-idioma, múltiples prestamistas reales.

**Anti-objetivos (si pasa esto, fracasó aunque funcione)**
- Presentarlo como score o como «belo decide quién es confiable».
- Que la IA invente o altere un hecho que el prestamista ve.
- Insinuar que belo presta dinero o que la constancia garantiza crédito.
- Que la demo se rompa en vivo por depender del LLM o de la red.
- Que lo que el prestamista ve no sea verificable independientemente de belo.

## 4. Restricciones

- Brief §04: datos simulados o servicios públicos; sin datos reales; sin evadir controles regulatorios; sin agentes operando la plata (aquí ningún flujo mueve fondos).
- Brief §05: repo público; demo desde el punto de vista de la persona usuaria.
- `AGENTS.md`: el LLM no es fuente de verdad; validación determinista; secretos fuera del repo.
- Plazo 2 días → priorizar flujo completo sobre amplitud.

## 5. Enfoques considerados

| Enfoque | Trade-off | Resultado |
|---|---|---|
| A. Next.js monolito + JWS Ed25519 | Más rápido, un deploy | Recomendado inicialmente |
| **B. FastAPI + Next.js + JWS Ed25519** | Separa trabajo backend/frontend entre devs; Python cómodo para datos e IA; cuesta 2 deploys + CORS + contrato API | **Elegido por el equipo** |
| C. SD-JWT VC (IETF) | Divulgación selectiva estándar; librerías inmaduras, más riesgo, sin beneficio visible en demo | Descartado; mencionar como roadmap |

**Divulgación selectiva sin SD-JWT:** como belo emite en el momento de compartir, firma *solo* los hechos elegidos. Lo no elegido nunca entra en el token.

## 6. Arquitectura

```
[Next.js (App Router, TS, Tailwind, mobile-first)]
  /                     selector de persona (demo)
  /historial            vista de Rosa: hechos + coach IA
  /compartir            NL → selección → revisión → emitir → QR
  /verificar#<jws>      vista prestamista: verifica en navegador (lib `jose`)
        |  REST/JSON
        v
[FastAPI (Python 3.12)]
  GET  /personas                       lista de personas sintéticas
  GET  /personas/{id}/hechos           motor de hechos (determinista)
  POST /personas/{id}/coach            IA: explicación + cómo fortalecer
  POST /personas/{id}/seleccion        IA: texto libre → ids de hechos (validado)
  POST /constancias                    emite JWS firmado con hechos elegidos
  POST /constancias/{jti}/revocar
  GET  /constancias/{jti}/estado       vigente | vencida | revocada
  GET  /.well-known/jwks.json          clave pública de belo (demo)
        |
  data/personas/*.json  (sintético)    SQLite: constancias emitidas/revocadas
  LLM: Claude API (modelo por env; por defecto claude-sonnet-5-5)
```

### 6.1 Motor de hechos (determinista, sin IA)

Calcula desde las transacciones sintéticas un catálogo fijo de hechos. Cada hecho tiene `id`, `etiqueta` legible, `valor`, y `sensible: bool`.

Catálogo mínimo:

| id | Ejemplo | Sensible |
|---|---|---|
| `antiguedad_meses` | 14 | no |
| `envios_total` | 28 | no |
| `frecuencia_envio_dias` | ~15 (mediana de intervalos) | no |
| `regularidad_pct` | 100% de intervalos dentro de tolerancia | no |
| `corredor` | PE → VE | no |
| `meses_con_ingresos` | 13 de 14 | no |
| `monto_promedio_envio_usd` | 100 | **sí** |
| `saldo_promedio_usd` | 85 | **sí** |

- «Intervalo dentro de tolerancia»: intervalo ≤ mediana × 1,5 (*decisión del diseñador; ajustable*).
- Tests unitarios obligatorios para el motor (es la fuente de verdad de lo que se firma).

### 6.2 IA (tres usos, todos con fallback)

1. **Coach** (`/coach`): recibe solo los hechos calculados; devuelve explicación en lenguaje simple (registro rioplatense/neutro, sin jerga cripto) de qué fortalece el historial. Fallback: texto plantilla.
2. **Selección en lenguaje natural** (`/seleccion`): recibe el texto de Rosa + catálogo de ids; devuelve salida estructurada `{incluir: [ids], excluir: [ids], explicacion}`. **Validación determinista**: ids deben existir en el catálogo; desconocidos se descartan. La UI muestra checkboxes pre-marcados para que Rosa confirme o ajuste. Fallback: checkboxes manuales (por defecto: todos los no sensibles).
3. **Vista previa explicada**: antes de emitir, explicación de «esto es exactamente lo que verá el prestamista». Puede reutilizar la llamada del coach o ser plantilla.

**Regla dura:** la IA nunca escribe hechos ni texto que vaya dentro del token firmado. Lo que el prestamista ve se renderiza de forma determinista desde los hechos firmados.

Defensa básica de prompt injection: el texto libre de Rosa solo puede producir ids del catálogo; nada más del output del LLM afecta lo firmado.

### 6.3 Constancia (JWS)

- Algoritmo: EdDSA (Ed25519). Python: `PyJWT[crypto]` o `joserfc` (*a elección del builder*). Frontend: `jose`.
- Payload:
  ```json
  {
    "iss": "<URL base del backend>",
    "sub": "persona-demo-rosa",
    "jti": "<uuid>",
    "iat": 0, "exp": 0,
    "tipo": "historial-sin-fronteras/v1",
    "datos_simulados": true,
    "titular": {"nombre": "Rosa M. (ficticia)", "documento": "PPT ***4821 (ficticio)"},
    "hechos": [{"id": "regularidad_pct", "etiqueta": "Envíos puntuales", "valor": 100}]
  }
  ```
- **Vinculación con el titular** (*decisión del diseñador*): `titular` va siempre en el token, no es opcional. El prestamista coteja nombre y documento con la persona presente, como con cualquier constancia en papel. Vinculación criptográfica (holder binding) queda fuera del MVP y se menciona como roadmap.
- `exp` = 7 días. `kid` en header coincide con JWKS.
- Clave privada: generada al iniciar si no existe, guardada en archivo **gitignored** (o env). Clave de demo, rotulada como tal.
- QR → `https://<frontend>/verificar#<jws>`. El token va en el fragmento (no viaja al servidor del frontend). Si el QR queda demasiado denso, el builder puede acortar etiquetas o usar ids cortos.

### 6.4 Vista del prestamista (`/verificar`)

1. Lee el JWS del fragmento.
2. Verifica que `iss` esté en la **lista de emisores de confianza** configurada en el verificador (*decisión del diseñador*: sin esto, cualquiera podría firmar con su propia clave y publicar su propio JWKS). Solo entonces descarga el JWKS de ese emisor y verifica la firma **en el navegador**.
3. Consulta `/constancias/{jti}/estado` (revocación). Si no responde: mostrar «Firma válida · estado de revocación no verificado» en amarillo, nunca ✓ verde completo.
4. Muestra: ✓/✗ firma, titular (nombre + documento para cotejar), emisor, fecha, vencimiento, estado, hechos (renderizado determinista), banner «Datos simulados».
5. Panel separado y rotulado «Simulación de Cooperativa Andina (no es de belo)»: regla de pre-aprobación determinista, p. ej. `antiguedad_meses ≥ 12 y regularidad_pct ≥ 90 → pre-aprobado hasta S/ 1.500` (*valores del diseñador; ajustables*). Si un hecho requerido no fue compartido, lo dice («la persona no compartió X»).

### 6.5 Datos sintéticos

- `data/personas/rosa.json`: 14 meses de transacciones (envíos PE→VE, ingresos, saldo). Generado por script reproducible (semilla fija) o a mano.
- Una segunda persona con historial corto/irregular para mostrar que el coach y la pre-aprobación responden distinto (*opcional; solo si sobra tiempo*).

## 6.6 Deploy (GCP) — día 1, no opcional

Demo en vivo con escaneo desde celulares ajenos → ambos servicios públicos con HTTPS desde el día 1.

- **Cloud Run**, un servicio por componente (`backend`, `frontend`), cada uno con su Dockerfile. HTTPS incluido.
- **Clave privada de firma en Secret Manager**, montada como env/archivo. Nunca generada al arrancar en Cloud Run: un reinicio cambiaría la clave e invalidaría los QR ya emitidos.
- Clave de la Claude API también en Secret Manager.
- **Backend con `min-instances=1` y `max-instances=1`** para que la SQLite de revocaciones sea única y no se pierda por escalado a cero. `ponytail:` estado en disco efímero de una sola instancia; si reinicia se pierden las revocaciones. Pasar a Firestore si hace falta durabilidad.
- Lista de emisores de confianza del verificador = URL pública del backend en Cloud Run.
- CORS del backend: solo la URL del frontend.
- Probar el día 1 con un celular real escaneando el QR desde otra red (datos móviles).

## 7. Guion de demo (≈3 min, desde la persona)

1. Rosa abre «Mi historial»: 14 meses, 28 envíos, 100% puntual. Coach IA: qué la fortalece.
2. Rosa escribe: «quiero mostrar que pago puntual, pero no cuánto mando». IA preselecciona; Rosa confirma.
3. Vista previa: «esto verá el prestamista». Emitir → QR.
4. Prestamista escanea: ✓ firma de belo, vigente, hechos sin montos → pre-aprobación simulada.
5. Rosa revoca la constancia → el prestamista recarga → ✗ revocada.
6. Cierre: control del usuario, nada de score, nada de mover plata, camino a estándar W3C/SD-JWT.

## 8. Reparto sugerido (3 devs)

1. **Datos + motor de hechos + tests** (Python).
2. **Firma/JWKS/estado/revocación (Python) + vista prestamista con verificación `jose` y QR (Next.js).**
3. **Vista de Rosa + endpoints de IA con fallbacks.**

Contrato de API (sección 6) se fija en la primera hora; frontend puede mockear mientras el backend avanza.

## 9. Lo que queda a criterio del builder

- Argumento de independencia para el pitch: la página `/verificar` es estática y sin backend propio; en producción el prestamista la corre en su sistema o la reemplaza por su software. Solo depende de belo para la clave pública y la revocación, igual que cualquier PKI.

- Librería JWS en Python, librería QR, estructura de carpetas (sugerencia: `backend/`, `frontend/`).
- Pipeline de deploy (Cloud Build, `gcloud run deploy --source`, etc.). Plan B: video grabado de la demo por si falla la red.
- Lovable: opcional para prototipar la UI. Si se usa para el frontend, este pasa a React+Vite (no Next.js); el resto del diseño no cambia.
- Detalles visuales; seguir «Si es complejo, no es belo».
- Prompts exactos y modelo concreto (configurable por env).
- Si el LLM se llama vía Anthropic SDK directo o por otra capa.

## 10. Riesgos

| Riesgo | Mitigación |
|---|---|
| Jurado lo lee como score | Lenguaje «constancia de hechos»; la decisión es del prestamista y está rotulada |
| LLM lento o caído en vivo | Fallbacks deterministas; precalentar; plan B en video |
| QR denso/ilegible | Etiquetas cortas; probar con celular real el día 1 |
| CORS / deploy de 2 servicios | Resolver en la primera hora; `allow_origins` explícito |
| Cloud Run reinicia y cambia la clave o pierde revocaciones | Clave en Secret Manager; backend min=max=1 instancia |
| Red del evento inestable | Probar con datos móviles; video de respaldo |
| Cifras de investigación no verificadas | Citar fuente en el pitch o no usarlas |
