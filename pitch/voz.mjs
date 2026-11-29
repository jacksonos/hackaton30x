// Genera la voz en off con Sol (TTS): un mp3 por escena en public/voz/<id>.mp3, desde escenas.json.
// Uso: npm run voz [-- <id> ...] [-- --forzar]   (sin ids: todas las escenas que falten)
// Requiere SOL_API_KEY en pitch/.env (no se commitea). Cada llamada consume caracteres: no hay reintentos automáticos.
import { Sol } from "buildsol";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(AQUI, "public", "voz");
const { escenas, voz_id } = JSON.parse(await fs.readFile(path.join(AQUI, "escenas.json"), "utf8"));
const args = process.argv.slice(2);
const forzar = args.includes("--forzar");
const pedidas = args.filter((a) => !a.startsWith("--"));

if (!process.env.SOL_API_KEY) {
  console.error("Falta SOL_API_KEY: créala en https://www.buildsol.ai/api-keys y guárdala en pitch/.env");
  process.exit(1);
}
const desconocidas = pedidas.filter((id) => !escenas.some((e) => e.id === id));
if (desconocidas.length) {
  console.error("Escenas desconocidas:", desconocidas.join(", "));
  process.exit(1);
}

const duracion = (f) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

await fs.mkdir(SALIDA, { recursive: true });
// Duración real de cada audio: la mezcla la usa para bajar la música mientras habla la voz.
const ARCHIVO_DUR = path.join(SALIDA, "duraciones.json");
const duraciones = JSON.parse(await fs.readFile(ARCHIVO_DUR, "utf8").catch(() => "{}"));
const sol = new Sol({ timeoutMs: 60000, maxRetries: 0 });

for (const e of escenas) {
  if (pedidas.length && !pedidas.includes(e.id)) continue;
  const destino = path.join(SALIDA, `${e.id}.mp3`);
  const existe = await fs.access(destino).then(() => true, () => false);
  if (existe && !forzar) {
    duraciones[e.id] = Number(duracion(destino).toFixed(2));
    console.log(`= ${e.id}: ya existe (usa --forzar para regenerar)`);
    continue;
  }
  const tmp = `${destino}.parcial`;
  try {
    const audio = await sol.speech.stream({
      text: e.voz_tts ?? e.voz, // voz_tts: cómo se pronuncia (p. ej. «Pep O-Es»); voz: lo que dice el subtítulo
      voice_id: voz_id,
      speed: e.velocidad ?? 1.0,
      output_format: "mp3",
    });
    await audio.save(tmp);
    await fs.rename(tmp, destino); // solo un audio completo reemplaza al anterior
  } catch (err) {
    await fs.rm(tmp, { force: true });
    console.error(`✗ ${e.id}: ${err.name} ${err.message}`);
    process.exitCode = 1;
    continue;
  }
  const d = duracion(destino);
  const margen = e.segundos - d;
  duraciones[e.id] = Number(d.toFixed(2));
  console.log(`${margen < 0.3 ? "⚠" : "✓"} ${e.id}: ${d.toFixed(1)} s de ${e.segundos} s${margen < 0.3 ? " → se corta: acortar texto o subir velocidad" : ""}`);
}
await fs.writeFile(ARCHIVO_DUR, JSON.stringify(duraciones, null, 2));
