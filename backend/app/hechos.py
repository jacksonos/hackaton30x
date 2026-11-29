import statistics
from collections import Counter
from datetime import date

from app.modelos import Hecho, Persona


def _meses_entre(desde: date, hasta: date) -> int:
    return (hasta.year - desde.year) * 12 + hasta.month - desde.month - (1 if hasta.day < desde.day else 0)


def calcular_hechos(persona: Persona, hoy: date) -> list[Hecho]:
    """Catálogo fijo de hechos, calculado de forma determinista (sin IA)."""
    trans = sorted(persona.transacciones, key=lambda t: t.fecha)
    if not trans:
        return []
    envios = [t for t in trans if t.tipo == "envio"]
    ingresos = [t for t in trans if t.tipo == "ingreso"]
    hechos = [
        Hecho(id="antiguedad_meses", etiqueta="Antigüedad en meses", valor=_meses_entre(trans[0].fecha, hoy), sensible=False),
        Hecho(id="envios_total", etiqueta="Envíos realizados", valor=len(envios), sensible=False),
    ]

    intervalos = [(b.fecha - a.fecha).days for a, b in zip(envios, envios[1:])]
    if intervalos:
        mediana = statistics.median(intervalos)
        puntuales = sum(1 for i in intervalos if i <= 1.5 * mediana)
        hechos.append(Hecho(id="frecuencia_envio_dias", etiqueta="Frecuencia de envío", valor=round(mediana), sensible=False))
        hechos.append(Hecho(id="regularidad_pct", etiqueta="Envíos puntuales", valor=round(100 * puntuales / len(intervalos)), sensible=False))

    if envios:
        destino = Counter(t.destino_pais for t in envios if t.destino_pais).most_common(1)
        if destino:
            hechos.append(Hecho(id="corredor", etiqueta="Corredor", valor=f"{persona.pais_residencia} → {destino[0][0]}", sensible=False))

    meses = {(t.fecha.year, t.fecha.month) for t in ingresos}
    hechos.append(Hecho(id="meses_con_ingresos", etiqueta="Meses con ingresos", valor=len(meses), sensible=False))

    if envios:
        promedio = statistics.mean(t.monto_usd for t in envios)
        hechos.append(Hecho(id="monto_promedio_envio_usd", etiqueta="Envío promedio", valor=round(promedio), sensible=True))
    hechos.append(Hecho(id="saldo_promedio_usd", etiqueta="Saldo promedio", valor=round(statistics.mean(t.saldo_usd for t in trans)), sensible=True))
    return hechos


def actividad_mensual(persona: Persona) -> list[dict]:
    """Envíos por mes y si hubo ingreso, desde el primer movimiento: para la línea de tiempo."""
    trans = sorted(persona.transacciones, key=lambda t: t.fecha)
    if not trans:
        return []
    meses: dict[str, dict] = {}
    a, m = trans[0].fecha.year, trans[0].fecha.month
    fin = (trans[-1].fecha.year, trans[-1].fecha.month)
    while (a, m) <= fin:
        meses[f"{a}-{m:02d}"] = {"mes": f"{a}-{m:02d}", "envios": 0, "ingreso": False}
        a, m = (a + 1, 1) if m == 12 else (a, m + 1)
    for t in trans:
        d = meses[t.fecha.strftime("%Y-%m")]
        if t.tipo == "envio":
            d["envios"] += 1
        else:
            d["ingreso"] = True
    return list(meses.values())
