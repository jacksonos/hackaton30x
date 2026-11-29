import type { Hecho } from "./tipos";

export type ResultadoPreaprobacion =
  | { resultado: "preaprobado"; montoSoles: 1500 }
  | { resultado: "no_preaprobado" }
  | { resultado: "faltan_datos"; faltantes: string[] };

const REQUERIDOS = ["antiguedad_meses", "regularidad_pct"] as const;

/** Simulación de Cooperativa Andina (no es de belo): regla determinista, sin IA. */
export function evaluarPreaprobacion(hechos: Hecho[]): ResultadoPreaprobacion {
  const por = new Map(hechos.map((h) => [h.id, Number(h.valor)]));
  const faltantes = REQUERIDOS.filter((id) => !por.has(id));
  if (faltantes.length > 0) return { resultado: "faltan_datos", faltantes: [...faltantes] };
  const ok = (por.get("antiguedad_meses") as number) >= 12 && (por.get("regularidad_pct") as number) >= 90;
  return ok ? { resultado: "preaprobado", montoSoles: 1500 } : { resultado: "no_preaprobado" };
}
