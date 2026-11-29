import type {
  CoachOut,
  EmitirOut,
  EstadoOut,
  HechosOut,
  PersonaResumen,
  SeleccionOut,
} from "./tipos";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

async function pedir<T>(ruta: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${ruta}`, init);
  if (!res.ok) {
    let detalle = "";
    try {
      detalle = (await res.json()).detail ?? "";
    } catch {}
    throw new Error(detalle || `Error ${res.status}`);
  }
  return res.json() as Promise<T>;
}

const post = (cuerpo?: unknown): RequestInit => ({
  method: "POST",
  headers: { "content-type": "application/json" },
  body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
});

const id = encodeURIComponent;

export const listarPersonas = () => pedir<PersonaResumen[]>("/personas");
export const obtenerHechos = (personaId: string) => pedir<HechosOut>(`/personas/${id(personaId)}/hechos`);
export const pedirCoach = (personaId: string) => pedir<CoachOut>(`/personas/${id(personaId)}/coach`, post());
export const pedirSeleccion = (personaId: string, texto: string) =>
  pedir<SeleccionOut>(`/personas/${id(personaId)}/seleccion`, post({ texto }));
export const emitir = (personaId: string, ids: string[]) =>
  pedir<EmitirOut>("/constancias", post({ persona_id: personaId, ids }));
export const revocar = (jti: string) => pedir<EstadoOut>(`/constancias/${id(jti)}/revocar`, post());
