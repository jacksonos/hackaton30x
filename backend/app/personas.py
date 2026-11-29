import re
from pathlib import Path

from app.modelos import Persona

DIR_PERSONAS = Path(__file__).resolve().parent.parent / "data" / "personas"
_ID_VALIDO = re.compile(r"^[a-z0-9_-]+$")


def cargar_persona(persona_id: str) -> Persona | None:
    if not _ID_VALIDO.match(persona_id):
        return None
    ruta = DIR_PERSONAS / f"{persona_id}.json"
    if not ruta.is_file():
        return None
    return Persona.model_validate_json(ruta.read_text(encoding="utf-8"))


def listar_personas() -> list[Persona]:
    return [Persona.model_validate_json(r.read_text(encoding="utf-8")) for r in sorted(DIR_PERSONAS.glob("*.json"))]
