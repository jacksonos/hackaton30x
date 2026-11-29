from datetime import date

from app.personas import cargar_persona, listar_personas


def test_rosa_carga():
    p = cargar_persona("rosa")
    assert p.nombre == "Rosa M. (ficticia)"
    assert p.documento == "PPT ***4821 (ficticio)"
    assert p.pais_residencia == "PE"
    envios = [t for t in p.transacciones if t.tipo == "envio"]
    assert len(envios) == 28 and all(t.destino_pais == "VE" for t in envios)


def test_persona_inexistente():
    assert cargar_persona("nadie") is None


def test_id_con_ruta_no_se_resuelve():
    assert cargar_persona("../personas/rosa") is None


def test_listar_incluye_rosa():
    assert "rosa" in {p.id for p in listar_personas()}


def test_rosa_rango_fechas_y_saldo():
    p = cargar_persona("rosa")
    fechas = [t.fecha for t in p.transacciones]
    assert min(fechas) == date(2025, 9, 20)
    assert max(fechas) <= date(2026, 11, 20)
    assert fechas == sorted(fechas)
    assert all(t.saldo_usd >= 0 for t in p.transacciones)


def test_rosa_ingresos_en_13_meses():
    p = cargar_persona("rosa")
    meses = {(t.fecha.year, t.fecha.month) for t in p.transacciones if t.tipo == "ingreso"}
    assert len(meses) == 13
