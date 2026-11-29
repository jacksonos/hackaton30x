# Video del pitch

Video de 2 min (1920×1080, 30 fps) armado con código: la app real se graba sola con Playwright y Remotion monta escenas, subtítulos y voz.

```
escenas.json        guion y duración de cada escena (fuente de verdad)
guion.md            textos para generar la voz en off
grabador/grabar.mjs maneja la app como Rosa y la entidad, y graba → public/clips/
src/Pitch.tsx       montaje (Remotion)
public/voz/<id>.mp3 voz en off por escena (opcional; no se commitea)
```

## 1. Grabar la demo

Requiere backend y frontend corriendo en local (`http://localhost:13000`, backend con una key de IA en `backend/.env`).

```bash
cd pitch/grabador && npm install
# Ubuntu 26.04: Playwright aún no la reconoce; se usan los binarios de 24.04
PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=ubuntu24.04-x64 npx playwright install chromium
node grabar.mjs        # ≈80 s → public/clips/{rosa,entidad}.webm + marcas.json
```

La verificación de la firma necesita Chromium ≥ 137 (Ed25519 en WebCrypto); por eso Playwright 1.55.

## 2. Voz en off

Generar un mp3 por escena con los textos de `guion.md` (Sol AI u otro TTS) y guardarlos en `public/voz/<id>.mp3`.

## 3. Render

```bash
cd pitch && npm install
npm run studio   # previsualizar
npm run render   # → out/pitch.mp4 (≈4 min con 8 núcleos)
```

Si cambian los textos o duraciones: editar `escenas.json`, regenerar `guion.md`, volver a grabar y renderizar.
