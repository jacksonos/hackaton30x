"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Tile } from "@/components/belo";
import { listarPersonas } from "@/lib/api";
import type { PersonaResumen } from "@/lib/tipos";

// Íconos de la barra inferior (trazos SVG).
const NAV: [string, string][] = [
  ["Inicio", "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"],
  ["Mi dinero", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3 6.5c0-1.4-1.3-2.5-3-2.5s-3 1-3 2.3c0 3 6 1.7 6 4.7 0 1.4-1.3 2.5-3 2.5s-3-1.1-3-2.5M12 5.5v13"],
  ["Tarjetas", "M3 6h18v12H3zM3 10h18M7 15h4"],
  ["Más", "M12 5v14M5 12h14"],
];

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
        <div className="mx-auto grid max-w-md grid-cols-4 pt-3 pb-4 text-sm text-tenue">
          {NAV.map(([texto, d], i) => (
            <span key={texto} className={`flex flex-col items-center gap-1 ${i === 0 ? "text-menta" : ""}`}>
              <svg viewBox="0 0 24 24" className="size-[26px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={d} />
              </svg>
              {texto}
            </span>
          ))}
        </div>
      </nav>
    </main>
  );
}
