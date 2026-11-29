export type Fuente = "ia" | "fallback";

export interface Hecho {
  id: string;
  etiqueta: string;
  valor: number | string;
  sensible: boolean;
}

export interface Transaccion {
  fecha: string; // ISO yyyy-mm-dd
  tipo: "envio" | "ingreso";
  monto_usd: number;
  saldo_usd: number;
  destino_pais?: string | null;
}

export interface Persona {
  id: string;
  nombre: string;
  documento: string;
  pais_residencia: string;
  transacciones: Transaccion[];
}

export interface PersonaResumen {
  id: string;
  nombre: string;
}

export interface HechosOut {
  hechos: Hecho[];
  datos_simulados: true;
}

export interface SeleccionIn {
  texto: string;
}

export interface SeleccionOut {
  incluir: string[];
  explicacion: string;
  fuente: Fuente;
}

export interface CoachOut {
  texto: string;
  fuente: Fuente;
}

export interface EmitirIn {
  persona_id: string;
  ids: string[];
}

export interface EmitirOut {
  jws: string;
  jti: string;
  exp: number;
}

export type Estado = "vigente" | "vencida" | "revocada";

export interface EstadoOut {
  estado: Estado;
}

export interface Jwk {
  kty: string;
  crv: string;
  x: string;
  kid: string;
  alg?: string;
  use?: string;
}

export interface Payload {
  iss: string;
  sub: string;
  jti: string;
  iat: number;
  exp: number;
  tipo: "historial-sin-fronteras/v1";
  datos_simulados: true;
  titular: { nombre: string; documento: string };
  hechos: Pick<Hecho, "id" | "etiqueta" | "valor">[];
}

export interface PrivacidadOut {
  texto: string;
  fuente: Fuente;
}

export interface ConstanciaResumen {
  jti: string;
  iat: number;
  exp: number;
  estado: "vigente" | "vencida" | "revocada";
  hechos: string[];
  verificaciones: number;
  ultima_verificacion: number | null;
}

export interface ActividadMes {
  mes: string; // yyyy-mm
  envios: number;
  ingreso: boolean;
}
