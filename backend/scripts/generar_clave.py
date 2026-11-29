"""Imprime una clave privada Ed25519 en PEM (clave de DEMO).

Uso: python backend/scripts/generar_clave.py
Pegar la salida en SIGNING_KEY_PEM (.env local, gitignored) o en Secret Manager.
"""
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

clave = Ed25519PrivateKey.generate()
print(
    clave.private_bytes(
        serialization.Encoding.PEM,
        serialization.PrivateFormat.PKCS8,
        serialization.NoEncryption(),
    ).decode(),
    end="",
)
