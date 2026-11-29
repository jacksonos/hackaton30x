# Deploy en Cloud Run

Dos servicios: `backend` (FastAPI) y `frontend` (Next.js), cada uno con su `Dockerfile`.
`main` está probado con Docker de punta a punta (2026-11-29): firma ✓, revocación ✗, «Mis constancias», IA con Groq.

## Checklist para quien despliega

- [ ] `gcloud` instalado y autenticado (`gcloud auth login`).
- [ ] Proyecto GCP **con facturación activa** (Cloud Run no funciona sin ella, ni siquiera en el free tier).
- [ ] API key de **Groq** (https://console.groq.com/keys). Se carga en Secret Manager en el paso 2; nunca en el repo ni en el chat.
- [ ] Clonar el repo y pararse en la raíz, en `main` actualizado.
- [ ] Pasos 0 → 5 de abajo, en orden (≈15 min; cada build tarda 3–5 min).
- [ ] Anotar las URLs en `memory/ARCHITECTURE.md` (sección URLs) y abrir PR.
- [ ] Al terminar la hackatón: paso 7 (apagar), porque el backend queda siempre encendido.

## 0. Variables

```bash
export PROJECT=<id-del-proyecto>
export REGION=southamerica-east1
gcloud config set project $PROJECT
gcloud config set run/region $REGION
export PNUM=$(gcloud projects describe $PROJECT --format='value(projectNumber)')
# URLs deterministas de Cloud Run: se conocen antes del primer deploy (CORS y emisor quedan bien de entrada)
export BACKEND_URL=https://backend-$PNUM.$REGION.run.app
export FRONTEND_URL=https://frontend-$PNUM.$REGION.run.app
```

## 1. APIs (una vez)

```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com secretmanager.googleapis.com
```

## 2. Secretos (una vez)

```bash
# Clave Ed25519 de DEMO (PKCS8 PEM, equivalente a backend/scripts/generar_clave.py).
# No regenerarla después: invalidaría todos los QR ya emitidos.
openssl genpkey -algorithm ed25519 | gcloud secrets create signing-key-pem --data-file=-
# API key de IA (no queda en el historial de la shell): pegarla y Enter. Proveedor de la demo: Groq (D-004).
# Para Anthropic u OpenRouter, cambiar el nombre del secreto y la variable en el paso 3.
read -rs KEY && printf '%s' "$KEY" | gcloud secrets create groq-api-key --data-file=- && unset KEY

SA=$PNUM-compute@developer.gserviceaccount.com
for s in signing-key-pem groq-api-key; do
  gcloud secrets add-iam-policy-binding $s \
    --member=serviceAccount:$SA --role=roles/secretmanager.secretAccessor
done
```

## 3. Backend

min=max=1: la revocación y el registro de verificaciones viven en SQLite local (`/tmp`), y una sola instancia
garantiza que todas las requests los vean. Si la instancia se reinicia se pierden (las constancias siguen
verificando porque la clave viene del secreto).

```bash
gcloud run deploy backend --source backend --allow-unauthenticated \
  --min-instances 1 --max-instances 1 \
  --set-secrets SIGNING_KEY_PEM=signing-key-pem:latest,GROQ_API_KEY=groq-api-key:latest \
  --set-env-vars ISSUER_URL=$BACKEND_URL,FRONTEND_ORIGIN=$FRONTEND_URL
curl $BACKEND_URL/health   # {"ok":true}
```

La primera vez pregunta si crear el repositorio de Artifact Registry `cloud-run-source-deploy`: responder `Y`.

## 4. Frontend

`NEXT_PUBLIC_*` se incrustan en el build. Se escriben en `frontend/.env.production`
(gitignored, pero sí se sube: `frontend/.gcloudignore` no lo excluye).

```bash
printf 'NEXT_PUBLIC_API_URL=%s\nNEXT_PUBLIC_TRUSTED_ISSUERS=%s\n' $BACKEND_URL $BACKEND_URL \
  > frontend/.env.production
gcloud run deploy frontend --source frontend --allow-unauthenticated
```

## 5. Verificar

```bash
curl $BACKEND_URL/.well-known/jwks.json                       # una clave EdDSA
curl -X POST $BACKEND_URL/personas/rosa/coach                  # "fuente":"ia" → Groq funciona
echo $FRONTEND_URL                                             # abrir desde un celular con datos móviles
```

Flujo completo: Home → «Tus envíos valen» → Ver mi historial → Compartir → emitir → escanear el QR desde
**otro** celular → ✓ firma válida → en el primero aparece «Tu constancia acaba de ser verificada» →
Mis constancias → Revocar → en el segundo, «Volver a verificar» → ✗ revocada.

## 6. Redesplegar tras cambios

Mismos comandos de los pasos 3 y 4 (las variables del paso 0 tienen que estar exportadas). Los secretos no se tocan.

## 7. Apagar (después de la hackatón)

```bash
gcloud run services delete frontend --quiet
gcloud run services delete backend --quiet
gcloud secrets delete signing-key-pem --quiet && gcloud secrets delete groq-api-key --quiet
```

## Problemas frecuentes

| Síntoma | Causa y solución |
|---|---|
| El build falla por permisos (`PERMISSION_DENIED`, `storage.objects.get`) | La cuenta de servicio de compilación no tiene permisos. `gcloud projects add-iam-policy-binding $PROJECT --member=serviceAccount:$PNUM-compute@developer.gserviceaccount.com --role=roles/run.builder` y reintentar. |
| El frontend carga pero «No pudimos cargar la cuenta» | CORS: `FRONTEND_ORIGIN` del backend no coincide con la URL real del frontend. Revisar `echo $FRONTEND_URL` y redesplegar el backend. |
| `/verificar` dice «Emisor no confiable» | `NEXT_PUBLIC_TRUSTED_ISSUERS` (build del frontend) ≠ `ISSUER_URL` (backend). Deben ser la misma URL, sin `/` final. |
| `/verificar` dice «Firma inválida» en un celular | Navegador viejo sin Ed25519 en WebCrypto. Requiere Chrome/Edge ≥ 137, Safari ≥ 17 o Firefox ≥ 129. |
| La IA responde siempre con la plantilla (`"fuente":"fallback"`) | El secreto `groq-api-key` no está montado o la key es inválida: ver `gcloud run services logs read backend`. La app funciona igual sin IA. |
| Las URLs reales no coinciden con las del paso 0 | Proyecto con URLs no deterministas: copiar la URL que imprime `gcloud run deploy`, exportarla en `BACKEND_URL`/`FRONTEND_URL` y redesplegar ambos. |

## Probar las imágenes en local

```bash
docker build -t hsf-backend backend
docker run --rm -p 18080:8080 -e PORT=8080 -e SIGNING_KEY_PEM="$(openssl genpkey -algorithm ed25519)" \
  -e ISSUER_URL=http://localhost:18080 -e FRONTEND_ORIGIN=http://localhost:13000 hsf-backend
# tests del backend sin Python local
docker run --rm -v "$PWD/backend:/app" -w /app hsf-backend python -m pytest -q -p no:cacheprovider
```
