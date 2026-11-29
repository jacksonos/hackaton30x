"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Encabezado, Pantalla, Tile } from "@/components/belo";

function Atajos() {
  const persona = useSearchParams().get("persona");
  const q = persona ? `?persona=${encodeURIComponent(persona)}` : "";
  const seccion = (titulo: string, tiles: React.ReactNode) => (
    <section className="aparecer mt-7">
      <h2 className="mb-4 text-xl font-bold">{titulo}</h2>
      <div className="grid grid-cols-4 gap-x-2 gap-y-6">{tiles}</div>
    </section>
  );

  return (
    <Pantalla>
      <Encabezado titulo="Atajos" volver={`/${q}`} />
      {seccion("Usar mi dinero", <>
        <Tile icono="💱" texto="Monedas de pago" />
        <Tile icono="🔄" texto="Cambiar monedas" />
        <Tile icono="💳" texto="Tarjeta global" />
        <Tile icono="🐷" texto="Alcancías" />
      </>)}
      {seccion("Cruzar fronteras", <>
        <Tile icono="📜" texto="Mi historial" href={`/intro${q}`} nuevo />
        <Tile icono="🌍" texto="Transferencia global" />
        <Tile icono="💶" texto="Enviar euros" />
        <Tile icono="💲" texto="Enviar USD₮" />
      </>)}
      <p className="mt-8 text-center text-xs text-tenue">Maqueta de demo: solo «Mi historial» está activo.</p>
    </Pantalla>
  );
}

export default function Page() {
  return (
    <Suspense>
      <Atajos />
    </Suspense>
  );
}
