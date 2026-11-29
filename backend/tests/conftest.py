import os
import tempfile

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

# Debe ir antes de importar app.*: constancias exige la clave al cargarse.
_CLAVE = Ed25519PrivateKey.generate()
os.environ["SIGNING_KEY_PEM"] = _CLAVE.private_bytes(
    serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()
).decode()
os.environ["DB_PATH"] = os.path.join(tempfile.mkdtemp(), "constancias.db")

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)
