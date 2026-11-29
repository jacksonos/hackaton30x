"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { BarraAccion, BotonLink, Encabezado, Fila, Pantalla } from "@/components/belo";

function Intro() {
  const persona = useSearchParams().get("persona");
  const q = persona ? `?persona=${encodeURIComponent(persona)}` : "";

  return (
    <Pantalla conBarra>
      <Encabezado titulo="Historial sin fronteras" volver={`/${q}`} />

      <div className="aparecer relative mx-auto aspect-[1.6] w-full max-w-sm overflow-hidden rounded-2xl bg-gradient-to-br from-violet-300 via-sky-200 to-emerald-200 p-5 text-neutral-900 shadow-lg">
        <span className="rounded-full bg-white/80 px-3 py-1 text-sm font-medium">📜 Constancia</span>
        <span className="absolute right-5 top-5 text-2xl font-bold text-white">belo</span>
        <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
          <span className="text-sm font-medium">Firmada · Revocable</span>
          <span className="text-3xl">✓</span>
        </div>
      </div>

      <p className="aparecer mt-6 text-center text-lg">
        Convierte tus <b>envíos de plata</b> en un historial que un prestamista puede verificar.
      </p>

      <div className="mt-6 divide-y divide-borde">
        <Fila icono="🙈" titulo="Tú decides qué se ve" detalle="Comparte solo los datos que elijas: sin montos si no quieres." />
        <Fila icono="✍️" titulo="Firmada por belo" detalle="El prestamista comprueba que nadie la alteró." />
        <Fila icono="↩️" titulo="Revocable cuando quieras" detalle="La anulas con un toque y deja de ser válida." />
        <Fila icono="🏦" titulo="Sin historial bancario" detalle="Tus remesas cuentan aunque nunca hayas tenido banco." />
      </div>

      <BarraAccion>
        <BotonLink href={`/historial${q}`}>Ver mi historial</BotonLink>
      </BarraAccion>
    </Pantalla>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Intro />
    </Suspense>
  );
}
