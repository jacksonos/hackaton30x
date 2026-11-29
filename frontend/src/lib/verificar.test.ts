import { beforeAll, describe, expect, it, vi } from "vitest";
import { SignJWT, exportJWK, generateKeyPair, type JWK } from "jose";
import { verificarConstancia } from "./verificar";
import { evaluarPreaprobacion } from "./preaprobacion";
import type { Hecho } from "./tipos";

const ISS = "https://belo.test";
const AHORA = Math.floor(Date.now() / 1000);

let jwsOk: string;
let jwsOtraClave: string;
let jwsVencido: string;
let jwksJson: { keys: JWK[] };

async function firmar(privateKey: CryptoKey, exp: number, extra: Record<string, unknown> = {}) {
  return new SignJWT({
    tipo: "historial-sin-fronteras/v1",
    datos_simulados: true,
    titular: { nombre: "Rosa M. (ficticia)", documento: "PPT ***4821 (ficticio)" },
    hechos: [{ id: "regularidad_pct", etiqueta: "Envíos puntuales", valor: 100 }],
    ...extra,
  })
    .setProtectedHeader({ alg: "EdDSA", kid: "belo-demo-1" })
    .setIssuer(ISS)
    .setSubject("persona-demo-rosa")
    .setJti("jti-1")
    .setIssuedAt(AHORA - 100)
    .setExpirationTime(exp)
    .sign(privateKey);
}

function alterar(jws: string): string {
  const [h, p, s] = jws.split(".");
  const payload = JSON.parse(Buffer.from(p, "base64url").toString());
  payload.hechos[0].valor = 5;
  return [h, Buffer.from(JSON.stringify(payload)).toString("base64url"), s].join(".");
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

const fetchOk = vi.fn(async (url: string | URL | Request) => {
  const u = String(url);
  if (u === `${ISS}/.well-known/jwks.json`) return json(jwksJson);
  if (u === `${ISS}/constancias/jti-1/estado`) return json({ estado: "vigente" });
  return json({}, 404);
}) as unknown as typeof fetch;

const fetchEstadoFalla = (async (url: string | URL | Request) => {
  if (String(url).endsWith("/.well-known/jwks.json")) return json(jwksJson);
  throw new Error("red caída");
}) as unknown as typeof fetch;

beforeAll(async () => {
  const { publicKey, privateKey } = await generateKeyPair("EdDSA", { extractable: true });
  const otra = await generateKeyPair("EdDSA");
  const jwk = await exportJWK(publicKey);
  jwksJson = { keys: [{ ...jwk, kid: "belo-demo-1", alg: "EdDSA", use: "sig" }] };
  jwsOk = await firmar(privateKey, AHORA + 3600);
  jwsOtraClave = await firmar(otra.privateKey, AHORA + 3600);
  jwsVencido = await firmar(privateKey, AHORA - 10);
});

describe("verificarConstancia", () => {
  it("válida y vigente", async () => {
    const r = await verificarConstancia(jwsOk, [ISS], fetchOk);
    expect(r).toMatchObject({ firma: "valida", estado: "vigente" });
    expect(r.payload?.titular.nombre).toBe("Rosa M. (ficticia)");
  });
  it("payload alterado → invalida", async () => {
    expect((await verificarConstancia(alterar(jwsOk), [ISS], fetchOk)).firma).toBe("invalida");
  });
  it("firmado con otra clave → invalida", async () => {
    expect((await verificarConstancia(jwsOtraClave, [ISS], fetchOk)).firma).toBe("invalida");
  });
  it("iss no confiable → no descarga JWKS", async () => {
    const f = vi.fn();
    expect((await verificarConstancia(jwsOk, ["https://otro"], f)).firma).toBe("emisor_no_confiable");
    expect(f).not.toHaveBeenCalled();
  });
  it("vencida", async () => {
    expect((await verificarConstancia(jwsVencido, [ISS], fetchOk)).estado).toBe("vencida");
  });
  it("estado caído → no_verificado con firma válida", async () => {
    expect(await verificarConstancia(jwsOk, [ISS], fetchEstadoFalla)).toMatchObject({
      firma: "valida",
      estado: "no_verificado",
    });
  });
  it("estado con respuesta no-200 o desconocida → no_verificado", async () => {
    const f = (async (url: string | URL | Request) =>
      String(url).endsWith("jwks.json") ? json(jwksJson) : json({ estado: "raro" })) as unknown as typeof fetch;
    expect((await verificarConstancia(jwsOk, [ISS], f)).estado).toBe("no_verificado");
  });
  it("revocada según el emisor", async () => {
    const f = (async (url: string | URL | Request) =>
      String(url).endsWith("jwks.json") ? json(jwksJson) : json({ estado: "revocada" })) as unknown as typeof fetch;
    expect((await verificarConstancia(jwsOk, [ISS], f)).estado).toBe("revocada");
  });
  it("JWKS inaccesible → invalida (no se puede verificar)", async () => {
    const f = (async () => {
      throw new Error("red caída");
    }) as unknown as typeof fetch;
    expect((await verificarConstancia(jwsOk, [ISS], f)).firma).toBe("invalida");
  });
  it("basura → malformada", async () => {
    expect((await verificarConstancia("xxx", [ISS], fetchOk)).firma).toBe("malformada");
  });
});

const h = (id: string, valor: number): Hecho => ({ id, etiqueta: id, valor, sensible: false });

describe("evaluarPreaprobacion", () => {
  it("pre-aprobación", () => {
    expect(evaluarPreaprobacion([h("antiguedad_meses", 14), h("regularidad_pct", 100)])).toEqual({
      resultado: "preaprobado",
      montoSoles: 1500,
    });
    expect(evaluarPreaprobacion([h("antiguedad_meses", 10), h("regularidad_pct", 100)]).resultado).toBe("no_preaprobado");
    expect(evaluarPreaprobacion([h("antiguedad_meses", 14)])).toEqual({
      resultado: "faltan_datos",
      faltantes: ["regularidad_pct"],
    });
  });
  it("umbrales exactos: 12 meses y 90%", () => {
    expect(evaluarPreaprobacion([h("antiguedad_meses", 12), h("regularidad_pct", 90)]).resultado).toBe("preaprobado");
    expect(evaluarPreaprobacion([h("antiguedad_meses", 12), h("regularidad_pct", 89)]).resultado).toBe("no_preaprobado");
  });
});
