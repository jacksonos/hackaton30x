import os
import time
from datetime import date

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.constancias import emitir, estado, jwks, listar, registrar_verificacion, revocar
from app.hechos import actividad_mensual, calcular_hechos
from app.ia import coach, privacidad, seleccionar
from app.modelos import (
    ActividadMes, CoachOut, ConstanciaResumen, EmitirIn, EmitirOut, EstadoOut,
    PrivacidadIn, PrivacidadOut, SeleccionIn, SeleccionOut,
)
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


def _hechos_de(persona_id: str):
    persona = cargar_persona(persona_id)
    if persona is None:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return calcular_hechos(persona, date.today())


@app.post("/personas/{persona_id}/coach")
def coach_persona(persona_id: str) -> CoachOut:
    return coach(_hechos_de(persona_id))


@app.post("/personas/{persona_id}/seleccion")
def seleccion_persona(persona_id: str, body: SeleccionIn) -> SeleccionOut:
    return seleccionar(body.texto, _hechos_de(persona_id))


@app.post("/personas/{persona_id}/privacidad")
def privacidad_persona(persona_id: str, body: PrivacidadIn) -> PrivacidadOut:
    hechos = _hechos_de(persona_id)
    ids = set(body.ids)
    return privacidad([h for h in hechos if h.id in ids], [h for h in hechos if h.id not in ids])


@app.get("/personas/{persona_id}/actividad")
def actividad_persona(persona_id: str) -> list[ActividadMes]:
    persona = cargar_persona(persona_id)
    if persona is None:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return actividad_mensual(persona)


@app.get("/personas/{persona_id}/constancias")
def constancias_persona(persona_id: str) -> list[ConstanciaResumen]:
    if cargar_persona(persona_id) is None:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    return listar(persona_id, int(time.time()))


@app.post("/constancias")
def emitir_constancia(body: EmitirIn) -> EmitirOut:
    persona = cargar_persona(body.persona_id)
    if persona is None:
        raise HTTPException(status_code=404, detail="Persona no encontrada")
    try:
        return emitir(persona, calcular_hechos(persona, date.today()), body.ids, int(time.time()))
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


@app.post("/constancias/{jti}/revocar")
def revocar_constancia(jti: str) -> EstadoOut:
    if not revocar(jti):
        raise HTTPException(status_code=404, detail="Constancia no encontrada")
    return EstadoOut(estado="revocada")


@app.get("/constancias/{jti}/estado")
def estado_constancia(jti: str) -> EstadoOut:
    ahora = int(time.time())
    e = estado(jti, ahora)
    if e is None:
        raise HTTPException(status_code=404, detail="Constancia no encontrada")
    registrar_verificacion(jti, ahora)
    return EstadoOut(estado=e)


@app.get("/.well-known/jwks.json")
def jwks_publico() -> dict:
    return jwks()
