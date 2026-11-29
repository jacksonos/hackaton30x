import type { Hecho } from "./tipos";

/** Render determinista de un hecho. Lo usan la vista de la persona y la del prestamista. */
export function formatearHecho(h: Hecho): string {
  switch (h.id) {
    case "regularidad_pct":
      return `${h.etiqueta}: ${h.valor}%`;
    case "frecuencia_envio_dias":
      return `${h.etiqueta}: cada ~${h.valor} días`;
    case "antiguedad_meses":
      return `${h.etiqueta}: ${h.valor} ${h.valor === 1 ? "mes" : "meses"}`;
    case "monto_promedio_envio_usd":
    case "saldo_promedio_usd":
      return `${h.etiqueta}: USD ${h.valor}`;
    default:
      return `${h.etiqueta}: ${h.valor}`;
  }
}
