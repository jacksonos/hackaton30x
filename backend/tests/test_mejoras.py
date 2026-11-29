from app.hechos import actividad_mensual, calcular_hechos
from app.ia import privacidad
from app.personas import cargar_persona
from tests.test_ia import falso, hechos_rosa


def test_mis_constancias_y_verificaciones(client):
    r = client.post("/constancias", json={"persona_id": "rosa", "ids": ["regularidad_pct", "corredor"]}).json()
    antes = {c["jti"]: c for c in client.get("/personas/rosa/constancias").json()}[r["jti"]]
    assert antes["estado"] == "vigente" and antes["verificaciones"] == 0
    assert set(antes["hechos"]) == {"regularidad_pct", "corredor"}
    client.get(f"/constancias/{r['jti']}/estado")
    client.get(f"/constancias/{r['jti']}/estado")
    client.post(f"/constancias/{r['jti']}/revocar")
    despues = {c["jti"]: c for c in client.get("/personas/rosa/constancias").json()}[r["jti"]]
    assert despues["verificaciones"] == 2 and despues["ultima_verificacion"] and despues["estado"] == "revocada"
    assert client.get("/personas/nadie/constancias").status_code == 404


def test_actividad_mensual_cubre_todos_los_meses():
    act = actividad_mensual(cargar_persona("rosa"))
    assert len(act) >= 14 and sum(m["envios"] for m in act) == 28
    assert all(len(m["mes"]) == 7 for m in act)


def test_privacidad_fallback_menciona_corredor_y_no_envia_montos():
    corredor = [h for h in hechos_rosa if h.id == "corredor"]
    assert "país" in privacidad(corredor, [], cliente=falso(error=RuntimeError())).texto
    sensibles = [h for h in hechos_rosa if h.sensible]
    c = falso(texto="La entidad sabrá cuánto envías.")
    out = privacidad(sensibles, [], cliente=c)
    assert out.fuente == "ia" and "1272" not in c.messages.llamadas[0]["messages"][0]["content"]


def test_privacidad_que_habla_de_aprobacion_usa_fallback():
    assert privacidad(hechos_rosa[:2], [], cliente=falso(texto="Te aprobarán seguro.")).fuente == "fallback"


def test_api_privacidad(client, monkeypatch):
    for v in ("ANTHROPIC_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY"):
        monkeypatch.delenv(v, raising=False)
    r = client.post("/personas/rosa/privacidad", json={"ids": ["corredor"]}).json()
    assert r["fuente"] == "fallback" and "país" in r["texto"]
