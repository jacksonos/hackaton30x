"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BarraAccion, BotonLink, Chip, Encabezado, Fila, ICONO_HECHO, Pantalla, Tarjeta } from "@/components/belo";
import { obtenerHechos, pedirCoach } from "@/lib/api";
import { formatearHecho } from "@/lib/formato";
import type { CoachOut, Hecho } from "@/lib/tipos";

function Historial() {
  const persona = useSearchParams().get("persona");
  const [hechos, setHechos] = useState<Hecho[] | null>(null);
  const [coach, setCoach] = useState<CoachOut | null | "error">(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!persona) return;
    obtenerHechos(persona).then((r) => setHechos(r.hechos)).catch((e) => setError(e.message));
    pedirCoach(persona).then(setCoach).catch(() => setCoach("error"));
  }, [persona]);

  if (!persona) return <p>Entra desde el <Link className="text-menta underline" href="/">inicio</Link>.</p>;
  const q = `?persona=${encodeURIComponent(persona)}`;

  return (
    <>
      <Encabezado titulo="Mi historial" volver={`/intro${q}`} />
      {error && <p className="text-red-400">No pudimos cargar tu historial: {error}</p>}
      {!hechos && !error && <p className="text-tenue">Cargando tu historial…</p>}

      {hechos && (
        <>
          <p className="aparecer mb-2 text-xs font-medium uppercase tracking-[0.25em] text-tenue">Lo que dicen tus envíos</p>
          <Tarjeta className="divide-y divide-borde py-1">
            {hechos.map((h) => (
              <Fila
                key={h.id}
                icono={ICONO_HECHO[h.id] ?? "•"}
                titulo={formatearHecho(h)}
                extra={h.sensible && <Chip>🔒 Privado</Chip>}
              />
            ))}
          </Tarjeta>

          <Tarjeta className="mt-4 border-menta/40 bg-gradient-to-br from-menta-oscuro to-tarjeta">
            <h2 className="flex items-center gap-2 font-semibold text-menta">✨ Qué fortalece tu historial</h2>
            {coach === null && <p className="mt-2 animate-pulse text-tenue">Preparando explicación…</p>}
            {coach === "error" && <p className="mt-2 text-tenue">No pudimos generar la explicación ahora.</p>}
            {coach && coach !== "error" && (
              <>
                <p className="mt-2 leading-relaxed">{coach.texto}</p>
                {process.env.NODE_ENV === "development" && coach.fuente === "fallback" && (
                  <p className="mt-1 text-xs text-tenue">(plantilla, sin IA)</p>
                )}
              </>
            )}
          </Tarjeta>

          <BarraAccion>
            <BotonLink href={`/compartir${q}`}>Compartir mi historial</BotonLink>
          </BarraAccion>
        </>
      )}
    </>
  );
}

export default function Page() {
  return (
    <Pantalla conBarra>
      <Suspense fallback={<p className="text-tenue">Cargando…</p>}>
        <Historial />
      </Suspense>
    </Pantalla>
  );
}
