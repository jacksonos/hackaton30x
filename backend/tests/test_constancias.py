from datetime import date

import os

import jwt
import pytest
from cryptography.hazmat.primitives import serialization

from app.constancias import emitir, estado, jwks, revocar
from app.hechos import calcular_hechos
from app.personas import cargar_persona

T = 1_700_000_000
CLAVE_PUBLICA = serialization.load_pem_private_key(os.environ["SIGNING_KEY_PEM"].encode(), None).public_key()
rosa = cargar_persona("rosa")
hechos_rosa = calcular_hechos(rosa, date(2026, 11, 29))


def test_emite_solo_ids_elegidos():
    out = emitir(rosa, hechos_rosa, ["regularidad_pct", "envios_total"], ahora=T)
    p = jwt.decode(out.jws, CLAVE_PUBLICA, algorithms=["EdDSA"], options={"verify_exp": False})
    assert {h["id"] for h in p["hechos"]} == {"regularidad_pct", "envios_total"}
    assert all(set(h) == {"id", "etiqueta", "valor"} for h in p["hechos"])
    assert p["exp"] - p["iat"] == 7 * 24 * 3600
    assert p["titular"] == {"nombre": "Rosa M. (ficticia)", "documento": "PPT ***4821 (ficticio)"}
    assert p["datos_simulados"] is True and p["tipo"] == "historial-sin-fronteras/v1"
    assert p["jti"] == out.jti and p["exp"] == out.exp
    assert jwt.get_unverified_header(out.jws)["kid"] == "belo-demo-1"


@pytest.mark.parametrize("ids", [[], ["no_existe"], ["envios_total", "no_existe"]])
def test_rechaza_seleccion_invalida(ids):
    with pytest.raises(ValueError):
        emitir(rosa, hechos_rosa, ids, ahora=T)


def test_estados():
    out = emitir(rosa, hechos_rosa, ["envios_total"], ahora=T)
    assert estado(out.jti, T) == "vigente"
    assert estado(out.jti, T + 8 * 24 * 3600) == "vencida"
    assert revocar(out.jti) is True
    assert estado(out.jti, T) == "revocada"
    assert estado("desconocido", T) is None
    assert revocar("desconocido") is False


def test_jwks_verifica_la_firma():
    k = jwks()["keys"][0]
    assert {k["kty"], k["crv"], k["kid"], k["alg"], k["use"]} == {"OKP", "Ed25519", "belo-demo-1", "EdDSA", "sig"}
    out = emitir(rosa, hechos_rosa, ["envios_total"], ahora=T)
    pub = jwt.PyJWK(k).key
    assert jwt.decode(out.jws, pub, algorithms=["EdDSA"], options={"verify_exp": False})["sub"] == "persona-demo-rosa"
    assert "d" not in k


def test_api_emision_invalida_422(client):
    assert client.post("/constancias", json={"persona_id": "rosa", "ids": []}).status_code == 422
    assert client.post("/constancias", json={"persona_id": "rosa", "ids": ["x"]}).status_code == 422


def test_api_persona_inexistente_404(client):
    assert client.post("/constancias", json={"persona_id": "nadie", "ids": ["envios_total"]}).status_code == 404


def test_api_flujo_completo(client):
    r = client.post("/constancias", json={"persona_id": "rosa", "ids": ["envios_total"]})
    assert r.status_code == 200
    jti = r.json()["jti"]
    assert client.get(f"/constancias/{jti}/estado").json() == {"estado": "vigente"}
    assert client.post(f"/constancias/{jti}/revocar").json() == {"estado": "revocada"}
    assert client.get(f"/constancias/{jti}/estado").json() == {"estado": "revocada"}
    assert client.get("/constancias/desconocido/estado").status_code == 404
    assert client.post("/constancias/desconocido/revocar").status_code == 404
    assert client.get("/.well-known/jwks.json").json()["keys"][0]["kid"] == "belo-demo-1"
