import os
from datetime import date

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.hechos import calcular_hechos
from app.personas import cargar_persona, listar_personas

app = FastAPI(title="belo simulado — Historial sin fronteras")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_ORIGIN", "http://localhost:3000")],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.get("/personas")
def personas() -> list[dict]:
    return [{"id": p.id, "nombre": p.nombre} for p in listar_personas()]


@app.get("/personas/{persona_id}/hechos")
def hechos(persona_id: str) -> dict:
    persona = cargar_persona(persona_id)
    if persona is None:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return {"hechos": calcular_hechos(persona, date.today()), "datos_simulados": True}
