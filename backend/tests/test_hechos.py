from datetime import date, timedelta

from app.hechos import calcular_hechos
from app.modelos import Persona, Transaccion
from app.personas import cargar_persona

HOY = date(2026, 11, 29)
BASE = date(2026, 1, 1)


def persona_con(transacciones: list[Transaccion]) -> Persona:
    return Persona(id="t", nombre="T", documento="D", pais_residencia="PE", transacciones=transacciones)


def fechas_envio(dias: list[int]) -> Persona:
    return persona_con([
        Transaccion(fecha=BASE + timedelta(days=d), tipo="envio", monto_usd=100, saldo_usd=500, destino_pais="VE")
        for d in dias
    ])


def hechos_de(persona: Persona) -> dict:
    return {h.id: h for h in calcular_hechos(persona, HOY)}


def persona_con_envios(n: int) -> Persona:
    return fechas_envio([15 * i for i in range(n)])


def test_rosa_hechos():
    h = {x.id: x for x in calcular_hechos(cargar_persona("rosa"), date(2026, 11, 29))}
    assert h["antiguedad_meses"].valor == 14
    assert h["envios_total"].valor == 28
    assert 13 <= h["frecuencia_envio_dias"].valor <= 17
    assert h["regularidad_pct"].valor == 100
    assert h["corredor"].valor == "PE → VE"
    assert h["meses_con_ingresos"].valor == 13
    assert h["monto_promedio_envio_usd"].sensible and h["saldo_promedio_usd"].sensible
    assert not h["regularidad_pct"].sensible


def test_intervalo_largo_baja_regularidad():
    # 5 envíos cada 15 días y un hueco de 40 días → 4 intervalos, 1 fuera de 1.5×mediana
    assert hechos_de(fechas_envio([0, 15, 30, 45, 85]))["regularidad_pct"].valor == 75


def test_menos_de_dos_envios_omite_frecuencia():
    ids = {x.id for x in calcular_hechos(persona_con_envios(1), date(2026, 11, 29))}
    assert "frecuencia_envio_dias" not in ids and "regularidad_pct" not in ids
    assert "envios_total" in ids


def test_antiguedad_resta_mes_si_no_cumplido():
    p = fechas_envio([0, 15])  # primera transacción 2026-01-01
    assert {h.id: h for h in calcular_hechos(p, date(2026, 3, 31))}["antiguedad_meses"].valor == 2
    assert {h.id: h for h in calcular_hechos(p, date(2026, 3, 1))}["antiguedad_meses"].valor == 2
    p2 = persona_con([Transaccion(fecha=date(2026, 1, 20), tipo="envio", monto_usd=1, saldo_usd=1, destino_pais="VE")])
    assert {h.id: h for h in calcular_hechos(p2, date(2026, 3, 19))}["antiguedad_meses"].valor == 1


def test_sin_transacciones_no_falla():
    assert calcular_hechos(persona_con([]), HOY) == []


def test_ids_sensibles_y_orden_estable():
    ids = [h.id for h in calcular_hechos(cargar_persona("rosa"), HOY)]
    assert ids == [
        "antiguedad_meses", "envios_total", "frecuencia_envio_dias", "regularidad_pct",
        "corredor", "meses_con_ingresos", "monto_promedio_envio_usd", "saldo_promedio_usd",
    ]
