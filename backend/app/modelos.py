from datetime import date
from typing import Literal

from pydantic import BaseModel


class Hecho(BaseModel):
    id: str
    etiqueta: str
    valor: int | str
    sensible: bool


class Transaccion(BaseModel):
    fecha: date
    tipo: Literal["envio", "ingreso"]
    monto_usd: float
    saldo_usd: float
    destino_pais: str | None = None


class Persona(BaseModel):
    id: str
    nombre: str
    documento: str
    pais_residencia: str
    transacciones: list[Transaccion]


class SeleccionIn(BaseModel):
    texto: str


class SeleccionOut(BaseModel):
    incluir: list[str]
    explicacion: str
    fuente: Literal["ia", "fallback"]


class CoachOut(BaseModel):
    texto: str
    fuente: Literal["ia", "fallback"]


class EmitirIn(BaseModel):
    persona_id: str
    ids: list[str]


class EmitirOut(BaseModel):
    jws: str
    jti: str
    exp: int


class EstadoOut(BaseModel):
    estado: Literal["vigente", "vencida", "revocada"]
