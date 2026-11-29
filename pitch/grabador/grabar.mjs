// Maneja la app real como lo haría Rosa (y la entidad) y graba ambas pantallas.
// Salida: ../public/clips/{rosa,entidad}.webm + marcas.json (segundo de inicio de cada escena en cada video).
// Requiere backend + frontend corriendo (APP_URL, por defecto http://localhost:13000) y, para la IA, una key en backend/.env.
import { chromium } from "playwright";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(AQUI, "..", "public", "clips");
const APP = process.env.APP_URL ?? "http://localhost:13000";
const { escenas } = JSON.parse(await fs.readFile(path.join(AQUI, "..", "escenas.json"), "utf8"));
const DURACION = Object.fromEntries(escenas.map((e) => [e.id, e.segundos * 1000]));
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

await fs.mkdir(SALIDA, { recursive: true });
const tmp = await fs.mkdtemp(path.join(SALIDA, "tmp-"));
const browser = await chromium.launch();

const rosaCtx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: "es-PE",
  recordVideo: { dir: tmp, size: { width: 390, height: 844 } },
});
const entCtx = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  locale: "es-PE",
  recordVideo: { dir: tmp, size: { width: 1280, height: 800 } },
});
const rosa = await rosaCtx.newPage();
const t0Rosa = Date.now();
const ent = await entCtx.newPage();
const t0Ent = Date.now();

const marcas = { rosa: {}, entidad: {}, eventos: [] };
// Momento exacto de cada evento sonoro, en segundos dentro del video indicado (para sincronizar efectos).
const ev = (nombre, video = "rosa") =>
  marcas.eventos.push({ nombre, video, t: (Date.now() - (video === "rosa" ? t0Rosa : t0Ent)) / 1000 });
const tocar = async (loc, video = "rosa") => {
  await loc.waitFor();
  ev("tap", video);
  await loc.click();
};
const suave = (p, y) => p.evaluate((y) => window.scrollTo({ top: y, behavior: "smooth" }), y);
const alFondo = (p) => p.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));

/** Marca el inicio de la escena, ejecuta las acciones y rellena hasta su duración exacta. */
async function escena(id, acciones, conEntidad = false) {
  const inicio = Date.now();
  marcas.rosa[id] = (inicio - t0Rosa) / 1000;
  if (conEntidad) marcas.entidad[id] = (inicio - t0Ent) / 1000;
  await acciones();
  const resto = DURACION[id] - (Date.now() - inicio);
  if (resto > 0) await pausa(resto);
  else console.warn(`⚠ ${id} se pasó ${-resto} ms de su duración`);
  console.log(`✓ ${id}`);
}

// Preparación (no entra al video): Home cargado y fuentes listas.
await rosa.goto(APP);
await rosa.getByText("Tus envíos valen").waitFor();
await ent.goto("about:blank");
await pausa(1500);

let jws = "";

await escena("entrada", async () => {
  await pausa(1200);
  await tocar(rosa.getByText("Tus envíos valen"));
  await rosa.getByRole("link", { name: "Ver mi historial" }).waitFor();
  await pausa(2200);
  await tocar(rosa.getByRole("link", { name: "Ver mi historial" }));
  await rosa.getByText("Tus envíos mes a mes").waitFor();
  await pausa(2000);
  await suave(rosa, 420);
  await rosa.getByText("Preparando explicación…").waitFor({ state: "detached", timeout: 20000 });
  await pausa(1500);
  await alFondo(rosa);
});

await escena("seleccion", async () => {
  await tocar(rosa.getByRole("link", { name: "Compartir mi historial" }));
  const caja = rosa.locator("textarea");
  await caja.waitFor();
  await pausa(600);
  ev("tecleo_inicio");
  await caja.pressSequentially("Solo quiero mostrar que pago puntual y desde cuándo", { delay: 35 });
  ev("tecleo_fin");
  const seleccion = rosa.waitForResponse((r) => r.url().includes("/seleccion"));
  await tocar(rosa.getByRole("button", { name: /Preparar selección/ }));
  await seleccion;
  await pausa(900);
  await suave(rosa, 380);
  await pausa(900);

  // Rosa agrega el corredor: la IA advierte qué revela; luego lo quita.
  const corredor = rosa.locator("label", { hasText: "Corredor" });
  if (!(await corredor.locator("input").isChecked())) {
    const aviso = rosa.waitForResponse((r) => r.url().includes("/privacidad"), { timeout: 20000 });
    ev("toggle");
    await corredor.click();
    await aviso;
  }
  await rosa.getByText("Antes de emitir: qué revelas").scrollIntoViewIfNeeded();
  await rosa.getByText("Analizando lo que vas a compartir…").waitFor({ state: "detached", timeout: 20000 });
  await pausa(4500);
  await corredor.scrollIntoViewIfNeeded();
  await pausa(500);
  ev("toggle");
  await corredor.click();
  await pausa(1800);
});

await escena("emision", async () => {
  const emitida = rosa.waitForResponse((r) => r.url().endsWith("/constancias") && r.request().method() === "POST");
  await tocar(rosa.getByRole("button", { name: "Emitir constancia" }));
  jws = (await (await emitida).json()).jws;
  await rosa.locator("article.imprimible").waitFor();
  ev("emitida");
  await pausa(2500);
  await suave(rosa, 500);
  await pausa(2200);
  await suave(rosa, 1100);
  await pausa(2200);
  await suave(rosa, 0);
});

await escena(
  "verificacion",
  async () => {
    const aviso = rosa
      .getByText("Tu constancia acaba de ser verificada")
      .waitFor({ timeout: 20000 })
      .then(() => ev("aviso"));
    await ent.goto(`${APP}/verificar#${jws}`);
    await ent.getByText(/Firma de belo válida/).waitFor({ timeout: 20000 });
    ev("verificada", "entidad");
    await pausa(3500);
    await suave(ent, 700);
    await pausa(3000);
    await alFondo(ent);
    // Rosa consulta cada 3 s: el aviso (5 s) llega solo; la línea de estado queda fija.
    await aviso;
  },
  true,
);

await escena(
  "revocacion",
  async () => {
    await tocar(rosa.getByRole("link", { name: /Ver mis constancias/ }));
    await rosa.getByRole("button", { name: "Revocar" }).first().waitFor();
    await pausa(1800);
    await tocar(rosa.getByRole("button", { name: "Revocar" }).first());
    await rosa.getByText("Revocada").first().waitFor();
    await pausa(800);
    await suave(ent, 0);
    await tocar(ent.getByRole("button", { name: "Volver a verificar" }), "entidad");
    await ent.getByText(/revocada por la persona titular/).waitFor();
    ev("revocada", "entidad");
    await suave(ent, 0);
  },
  true,
);

await rosaCtx.close();
await entCtx.close();
await browser.close();
await fs.rename(await rosa.video().path(), path.join(SALIDA, "rosa.webm"));
await fs.rename(await ent.video().path(), path.join(SALIDA, "entidad.webm"));
await fs.rm(tmp, { recursive: true, force: true });
await fs.writeFile(path.join(SALIDA, "marcas.json"), JSON.stringify(marcas, null, 2));
console.log("Listo:", SALIDA, marcas);
