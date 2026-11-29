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

## 2. Voz en off (Sol)

TTS de [Sol](https://www.buildsol.ai/docs) con el SDK oficial `buildsol`. La voz es `voz_id` en `escenas.json`
(por defecto «Jimena», voz de presentación; el catálogo se consulta con `sol.voices.list()`).

```bash
cp .env.example .env     # pegar SOL_API_KEY (https://www.buildsol.ai/api-keys); .env no se commitea
npm run voz              # genera las escenas que falten → public/voz/<id>.mp3
npm run voz -- idea --forzar   # regenerar una escena
```

El script avisa si un audio dura más que su escena (se cortaría): acortar el texto o subir `velocidad` en esa escena.
No reintenta solo: cada llamada consume caracteres del saldo de Sol.

## 3. Música y efectos

```bash
./audio.sh   # descarga la música y genera los efectos → public/musica/, public/sfx/
```

- Música: «Inspired», Kevin MacLeod (incompetech.com), **CC BY 4.0**: el crédito aparece en el cierre del video.
- Efectos: sintetizados con ffmpeg en `audio.sh` (propios, sin licencias de terceros).
- La música baja sola mientras habla la voz (usa `public/voz/duraciones.json`) y los efectos se disparan en los
  eventos que anota el grabador (`marcas.json` → `eventos`). Volúmenes en `src/Pitch.tsx` (`SFX`, `MUSICA_*`).

## 4. Render

```bash
cd pitch && npm install
npm run studio   # previsualizar
npm run render   # → out/pitch.mp4 (≈4 min con 8 núcleos)
```

Si cambian los textos o duraciones: editar `escenas.json`, regenerar `guion.md`, volver a grabar y renderizar.
