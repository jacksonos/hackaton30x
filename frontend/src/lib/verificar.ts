import { createLocalJWKSet, decodeJwt, errors, jwtVerify } from "jose";
import type { Estado, Payload } from "./tipos";

export interface ResultadoVerificacion {
  firma: "valida" | "invalida" | "emisor_no_confiable" | "malformada";
  estado: Estado | "no_verificado";
  payload?: Payload;
}

const TIPO = "historial-sin-fronteras/v1";
const ESTADOS: readonly string[] = ["vigente", "vencida", "revocada"];
const quitarBarra = (u: string) => u.replace(/\/+$/, "");

/**
 * Verifica una constancia en el navegador del prestamista.
 * 1) `iss` debe estar en la lista de emisores de confianza (antes de tocar la red).
 * 2) Descarga el JWKS del emisor y verifica la firma EdDSA.
 * 3) Consulta la revocación; si falla, estado "no_verificado" (nunca se asume vigente).
 */
export async function verificarConstancia(
  jws: string,
  emisoresConfiables: string[],
  fetchFn: typeof fetch = fetch,
): Promise<ResultadoVerificacion> {
  let iss: string | undefined;
  try {
    iss = decodeJwt(jws).iss; // sin verificar: solo para chequear la lista
  } catch {
    return { firma: "malformada", estado: "no_verificado" };
  }
  if (typeof iss !== "string") return { firma: "malformada", estado: "no_verificado" };

  const base = quitarBarra(iss);
  if (!emisoresConfiables.map(quitarBarra).includes(base)) {
    return { firma: "emisor_no_confiable", estado: "no_verificado" };
  }

  let payload: Payload;
  let vencida = false;
  try {
    const res = await fetchFn(`${base}/.well-known/jwks.json`);
    if (!res.ok) throw new Error("jwks");
    const jwks = createLocalJWKSet(await res.json());
    payload = (await jwtVerify(jws, jwks, { issuer: iss, algorithms: ["EdDSA"] })).payload as unknown as Payload;
  } catch (e) {
    if (e instanceof errors.JWTExpired) {
      // jose valida la firma antes que los claims: vencida implica firma válida.
      payload = e.payload as unknown as Payload;
      vencida = true;
    } else {
      return { firma: "invalida", estado: "no_verificado" };
    }
  }

  if (payload.tipo !== TIPO || typeof payload.jti !== "string") {
    return { firma: "malformada", estado: "no_verificado" };
  }
  if (vencida) return { firma: "valida", estado: "vencida", payload };

  try {
    const res = await fetchFn(`${base}/constancias/${encodeURIComponent(payload.jti)}/estado`);
    if (!res.ok) throw new Error("estado");
    const { estado } = (await res.json()) as { estado: string };
    if (!ESTADOS.includes(estado)) throw new Error("estado desconocido");
    return { firma: "valida", estado: estado as Estado, payload };
  } catch {
    return { firma: "valida", estado: "no_verificado", payload };
  }
}
