def test_health(client):
    assert client.get("/health").json() == {"ok": True}


def test_listar_personas(client):
    r = client.get("/personas")
    assert r.status_code == 200
    assert {"id": "rosa", "nombre": "Rosa M. (ficticia)"} in r.json()
    assert all(set(p) == {"id", "nombre"} for p in r.json())


def test_hechos_rosa(client):
    r = client.get("/personas/rosa/hechos")
    assert r.status_code == 200 and r.json()["datos_simulados"] is True
    assert any(h["id"] == "envios_total" for h in r.json()["hechos"])


def test_persona_404(client):
    assert client.get("/personas/nadie/hechos").status_code == 404
