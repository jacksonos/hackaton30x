"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Tile } from "@/components/belo";
import { listarPersonas } from "@/lib/api";
import type { PersonaResumen } from "@/lib/tipos";

/** Réplica simulada del Home de la app: punto de entrada de la demo. */
export default function Inicio() {
  const [persona, setPersona] = useState<PersonaResumen | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    listarPersonas().then((l) => setPersona(l[0] ?? null)).catch(() => setError(true));
  }, []);

  const q = persona ? `?persona=${encodeURIComponent(persona.id)}` : "";
  const nombre = persona?.nombre ?? "…";

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pt-10 pb-28">
      <header className="aparecer flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-menta-oscuro font-bold text-menta">
          {nombre.charAt(0)}
        </span>
        <span className="font-semibold text-menta">{nombre}</span>
      </header>
      {error && <p className="mt-4 text-red-400">No pudimos cargar la cuenta. Revisa que el backend esté corriendo.</p>}

      <section className="aparecer mt-5 rounded-2xl border border-borde bg-tarjeta p-5">
        <div className="flex items-center justify-between text-tenue">
          <span>Disponible para usar</span>
          <span className="font-medium text-white">USD₮</span>
        </div>
        <p className="mt-2 text-4xl font-bold tracking-widest">••••</p>
        <div className="mt-5 grid grid-cols-3 gap-2" aria-hidden>
          {[["↘", "Depositar"], ["⇄", "Convertir"], ["↗", "Enviar"]].map(([i, t]) => (
            <div key={t} className="flex flex-col items-center gap-2 opacity-60">
              <span className="flex size-16 items-center justify-center rounded-full bg-menta text-2xl font-bold text-black">{i}</span>
              <span className="text-sm font-semibold">{t}</span>
            </div>
          ))}
        </div>
      </section>

      <Link
        href={`/intro${q}`}
        className="aparecer mt-4 flex items-center gap-4 rounded-2xl border border-menta/40 bg-gradient-to-br from-menta-oscuro to-tarjeta p-4 transition active:scale-[0.98]"
      >
        <span className="text-4xl">📜</span>
        <span className="flex-1">
          <span className="block text-lg font-semibold">Tus envíos valen</span>
          <span className="block text-sm text-tenue">Conviértelos en un historial que un prestamista puede verificar.</span>
        </span>
        <span className="text-xl text-menta">›</span>
      </Link>

      <div className="mt-7 flex items-center justify-between">
        <h2 className="text-xl font-bold">Atajos</h2>
        <Link href={`/atajos${q}`} className="font-semibold text-menta">Ver más ›</Link>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        <Tile icono="💲" texto="Depositar USD₮" />
        <Tile icono="📜" texto="Mi historial" href={`/intro${q}`} nuevo />
        <Tile icono="📆" texto="Compra automática" />
        <Tile icono="🔳" texto="Pagar en LATAM" />
      </div>

      <nav className="fixed inset-x-0 bottom-0 border-t border-borde bg-tarjeta" aria-hidden>
        <div className="mx-auto grid max-w-md grid-cols-4 py-3 text-center text-xs text-tenue">
          <span className="text-menta">⌂<br />Inicio</span>
          <span>$<br />Mi dinero</span>
          <span>▭<br />Tarjetas</span>
          <span>＋<br />Más</span>
        </div>
      </nav>
    </main>
  );
}
