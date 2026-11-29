import { describe, expect, it } from "vitest";
import { formatearHecho } from "./formato";
import type { Hecho } from "./tipos";

const h = (id: string, etiqueta: string, valor: number | string, sensible = false): Hecho => ({
  id,
  etiqueta,
  valor,
  sensible,
});

describe("formatearHecho", () => {
  it("regularidad en porcentaje", () => {
    expect(formatearHecho(h("regularidad_pct", "Envíos puntuales", 100))).toBe("Envíos puntuales: 100%");
  });
  it("frecuencia de envío", () => {
    expect(formatearHecho(h("frecuencia_envio_dias", "Frecuencia de envío", 15))).toBe(
      "Frecuencia de envío: cada ~15 días",
    );
  });
  it("corredor", () => {
    expect(formatearHecho(h("corredor", "Corredor", "PE → VE"))).toBe("Corredor: PE → VE");
  });
  it("montos en USD", () => {
    expect(formatearHecho(h("monto_promedio_envio_usd", "Envío promedio", 100, true))).toBe("Envío promedio: USD 100");
    expect(formatearHecho(h("saldo_promedio_usd", "Saldo promedio", 250, true))).toBe("Saldo promedio: USD 250");
  });
  it("conteos y plazos", () => {
    expect(formatearHecho(h("antiguedad_meses", "Antigüedad", 14))).toBe("Antigüedad: 14 meses");
    expect(formatearHecho(h("meses_con_ingresos", "Meses con ingresos", 13))).toBe("Meses con ingresos: 13");
    expect(formatearHecho(h("envios_total", "Envíos totales", 28))).toBe("Envíos totales: 28");
  });
});
