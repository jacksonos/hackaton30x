"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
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

  if (!persona) return <p>Elige una persona desde el <Link className="underline" href="/">inicio</Link>.</p>;
  if (error) return <p className="text-red-700">No pudimos cargar tu historial: {error}</p>;
  if (!hechos) return <p>Cargando tu historial…</p>;

  return (
    <>
      <h1 className="text-2xl font-semibold">Mi historial</h1>
      <ul className="grid gap-2">
        {hechos.map((h) => (
          <li key={h.id} className="flex items-center justify-between rounded border border-gray-300 p-3">
            <span>{formatearHecho(h)}</span>
            {h.sensible && (
              <span className="ml-2 shrink-0 rounded bg-gray-200 px-2 py-0.5 text-xs">privado</span>
            )}
          </li>
        ))}
      </ul>

      <section className="rounded bg-blue-50 p-3">
        <h2 className="font-medium">Qué fortalece tu historial</h2>
        {coach === null && <p className="text-sm text-gray-600">Preparando explicación…</p>}
        {coach === "error" && <p className="text-sm text-gray-600">No pudimos generar la explicación ahora.</p>}
        {coach && coach !== "error" && (
          <>
            <p>{coach.texto}</p>
            {process.env.NODE_ENV === "development" && coach.fuente === "fallback" && (
              <p className="mt-1 text-xs text-gray-500">(plantilla, sin IA)</p>
            )}
          </>
        )}
      </section>

      <Link
        href={`/compartir?persona=${encodeURIComponent(persona)}`}
        className="block rounded bg-blue-700 p-3 text-center font-medium text-white"
      >
        Compartir mi historial
      </Link>
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <Suspense fallback={<p>Cargando…</p>}>
        <Historial />
      </Suspense>
    </main>
  );
}
