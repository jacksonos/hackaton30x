# Deploy en Cloud Run

Requisitos: `gcloud` autenticado (`gcloud auth login`) y un proyecto GCP con facturación.

## 0. Variables

```bash
export PROJECT=<id-del-proyecto>
export REGION=southamerica-east1
gcloud config set project $PROJECT
gcloud config set run/region $REGION
export PNUM=$(gcloud projects describe $PROJECT --format='value(projectNumber)')
# URLs deterministas de Cloud Run: se conocen antes del primer deploy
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
# Clave Ed25519 de DEMO (PKCS8 PEM, equivalente a backend/scripts/generar_clave.py)
openssl genpkey -algorithm ed25519 | gcloud secrets create signing-key-pem --data-file=-
# API key de IA (no queda en el historial de la shell). Proveedor de la demo: Groq (D-004).
# Para Anthropic u OpenRouter, cambiar el nombre del secreto y la variable en el paso 3.
read -rs KEY && printf '%s' "$KEY" | gcloud secrets create groq-api-key --data-file=- && unset KEY

SA=$PNUM-compute@developer.gserviceaccount.com
for s in signing-key-pem groq-api-key; do
  gcloud secrets add-iam-policy-binding $s \
    --member=serviceAccount:$SA --role=roles/secretmanager.secretAccessor
done
```

## 3. Backend

min=max=1: la revocación vive en SQLite local (`/tmp`), y una sola instancia garantiza que todas las requests la vean.

```bash
gcloud run deploy backend --source backend --allow-unauthenticated \
  --min-instances 1 --max-instances 1 \
  --set-secrets SIGNING_KEY_PEM=signing-key-pem:latest,GROQ_API_KEY=groq-api-key:latest \
  --set-env-vars ISSUER_URL=$BACKEND_URL,FRONTEND_ORIGIN=$FRONTEND_URL
curl $BACKEND_URL/health   # {"ok":true}
```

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
curl $BACKEND_URL/.well-known/jwks.json   # una clave EdDSA
echo $FRONTEND_URL                          # abrir desde un celular con datos móviles
```

Después: emitir constancia → escanear el QR desde otro celular → verde.
Si el backend se reinicia (`gcloud run services update backend --update-labels r=$(date +%s)`), un QR emitido antes tiene que seguir verificando, porque la clave viene del secreto.

## Probar las imágenes en local

```bash
docker build -t hsf-backend backend
docker run --rm -p 18080:8080 -e PORT=8080 -e SIGNING_KEY_PEM="$(openssl genpkey -algorithm ed25519)" \
  -e ISSUER_URL=http://localhost:18080 -e FRONTEND_ORIGIN=http://localhost:13000 hsf-backend
# tests del backend sin Python local
docker run --rm -v "$PWD/backend:/app" -w /app hsf-backend python -m pytest -q -p no:cacheprovider
```
