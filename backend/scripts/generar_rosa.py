"""Genera backend/data/personas/rosa.json (datos sintéticos, semilla fija).

Uso: python backend/scripts/generar_rosa.py
"""
import json
import random
from datetime import date, timedelta
from pathlib import Path

random.seed(42)

SALIDA = Path(__file__).resolve().parent.parent / "data" / "personas" / "rosa.json"
PRIMER_ENVIO = date(2025, 9, 20)
LIMITE = date(2026, 11, 20)
N_ENVIOS = 28
MES_SIN_INGRESO = (2026, 3)


def fechas_envio() -> list[date]:
    fechas = [PRIMER_ENVIO]
    while len(fechas) < N_ENVIOS:
        fechas.append(fechas[-1] + timedelta(days=15 + random.randint(-2, 2)))
    assert fechas[-1] <= LIMITE
    return fechas


def fechas_ingreso() -> list[date]:
    # Un ingreso mensual el día 20, de sep-2025 a oct-2026 (14 meses), salvo un mes.
    salida = []
    for i in range(14):
        y, m = divmod(2025 * 12 + 8 + i, 12)
        if (y, m + 1) != MES_SIN_INGRESO:
            salida.append(date(y, m + 1, 20))
    return salida


def main() -> None:
    eventos = [(f, 0, "ingreso", float(random.randint(300, 600))) for f in fechas_ingreso()]
    eventos += [(f, 1, "envio", float(random.randint(95, 105))) for f in fechas_envio()]
    eventos.sort(key=lambda e: (e[0], e[1]))  # mismo día: primero el ingreso

    saldo = 0.0
    trans = []
    for fecha, _, tipo, monto in eventos:
        saldo += monto if tipo == "ingreso" else -monto
        assert saldo >= 0, f"saldo negativo en {fecha}"
        trans.append({
            "fecha": fecha.isoformat(),
            "tipo": tipo,
            "monto_usd": monto,
            "saldo_usd": saldo,
            "destino_pais": "VE" if tipo == "envio" else None,
        })

    persona = {
        "id": "rosa",
        "nombre": "Rosa M. (ficticia)",
        "documento": "PPT ***4821 (ficticio)",
        "pais_residencia": "PE",
        "transacciones": trans,
    }
    SALIDA.write_text(json.dumps(persona, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
