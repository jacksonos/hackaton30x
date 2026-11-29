import os
import sqlite3
import uuid
from typing import Literal

import jwt
from cryptography.hazmat.primitives import serialization

from app.modelos import EmitirOut, Hecho, Persona

KID = "belo-demo-1"
TIPO = "historial-sin-fronteras/v1"
VIGENCIA_SEG = 7 * 24 * 3600


def _cargar_clave():
    pem = os.environ.get("SIGNING_KEY_PEM")
    if not pem:
        raise RuntimeError("Falta SIGNING_KEY_PEM (genera una con backend/scripts/generar_clave.py)")
    return serialization.load_pem_private_key(pem.replace("\\n", "\n").encode(), password=None)


_CLAVE = _cargar_clave()  # falla al arrancar si falta; nunca se genera sola


def _db() -> sqlite3.Connection:
    con = sqlite3.connect(os.environ.get("DB_PATH", "/tmp/constancias.db"))
    con.execute(
        "CREATE TABLE IF NOT EXISTS constancias("
        "jti TEXT PRIMARY KEY, sub TEXT, exp INTEGER, revocada INTEGER DEFAULT 0)"
    )
    return con


def emitir(persona: Persona, hechos: list[Hecho], ids: list[str], ahora: int) -> EmitirOut:
    if not ids:
        raise ValueError("Selecciona al menos un hecho")
    por_id = {h.id: h for h in hechos}
    desconocidos = [i for i in ids if i not in por_id]
    if desconocidos:
        raise ValueError(f"Hechos desconocidos: {desconocidos}")
    elegidos = [h for h in hechos if h.id in set(ids)]  # solo lo elegido entra al token

    jti = str(uuid.uuid4())
    exp = ahora + VIGENCIA_SEG
    sub = f"persona-demo-{persona.id}"
    payload = {
        "iss": os.environ.get("ISSUER_URL", "http://localhost:8000"),
        "sub": sub,
        "jti": jti,
        "iat": ahora,
        "exp": exp,
        "tipo": TIPO,
        "datos_simulados": True,
        "titular": {"nombre": persona.nombre, "documento": persona.documento},
        "hechos": [{"id": h.id, "etiqueta": h.etiqueta, "valor": h.valor} for h in elegidos],
    }
    jws = jwt.encode(payload, _CLAVE, algorithm="EdDSA", headers={"kid": KID})
    with _db() as con:
        con.execute("INSERT INTO constancias(jti, sub, exp) VALUES (?, ?, ?)", (jti, sub, exp))
    return EmitirOut(jws=jws, jti=jti, exp=exp)


def estado(jti: str, ahora: int) -> Literal["vigente", "vencida", "revocada"] | None:
    with _db() as con:
        fila = con.execute("SELECT exp, revocada FROM constancias WHERE jti = ?", (jti,)).fetchone()
    if fila is None:
        return None
    exp, revocada = fila
    if revocada:
        return "revocada"
    return "vencida" if ahora >= exp else "vigente"


def revocar(jti: str) -> bool:
    with _db() as con:
        return con.execute("UPDATE constancias SET revocada = 1 WHERE jti = ?", (jti,)).rowcount > 0


def jwks() -> dict:
    jwk = jwt.algorithms.OKPAlgorithm.to_jwk(_CLAVE.public_key(), as_dict=True)
    return {"keys": [{**jwk, "kid": KID, "alg": "EdDSA", "use": "sig"}]}
