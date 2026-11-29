"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listarPersonas } from "@/lib/api";
import type { PersonaResumen } from "@/lib/tipos";

export default function Inicio() {
  const [personas, setPersonas] = useState<PersonaResumen[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    listarPersonas().then(setPersonas).catch(() => setError(true));
  }, []);

  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <h1 className="text-2xl font-semibold">Historial sin fronteras</h1>
      <p className="text-gray-700">
        Convierte tu historial de remesas en una constancia verificable que tú controlas.
      </p>
      <h2 className="font-medium">¿Quién eres? (personas ficticias)</h2>
      {error && <p className="text-red-700">No pudimos cargar las personas. Intenta de nuevo.</p>}
      {!personas && !error && <p>Cargando…</p>}
      <ul className="space-y-2">
        {personas?.map((p) => (
          <li key={p.id}>
            <Link
              href={`/historial?persona=${encodeURIComponent(p.id)}`}
              className="block rounded border border-gray-300 p-3 font-medium hover:bg-gray-50"
            >
              {p.nombre}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
