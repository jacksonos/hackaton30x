"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { Boton, Encabezado, Pantalla, Tarjeta } from "@/components/belo";
import { folio } from "@/components/Constancia";
import { listarConstancias, revocar } from "@/lib/api";
import type { ConstanciaResumen } from "@/lib/tipos";

const fecha = (seg: number) => new Date(seg * 1000).toLocaleDateString("es-PE", { day: "numeric", month: "short" });
const hora = (seg: number) =>
  new Date(seg * 1000).toLocaleString("es-PE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const ESTADO: Record<ConstanciaResumen["estado"], [string, string]> = {
  vigente: ["Vigente", "bg-menta/15 text-menta"],
  vencida: ["Vencida", "bg-neutral-700 text-tenue"],
  revocada: ["Revocada", "bg-red-500/15 text-red-400"],
};

function Lista() {
  const persona = useSearchParams().get("persona");
  const [lista, setLista] = useState<ConstanciaResumen[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(() => {
    if (persona) listarConstancias(persona).then(setLista).catch((e) => setError(e.message));
  }, [persona]);

  useEffect(() => {
    cargar();
    const t = setInterval(cargar, 4000); // refleja verificaciones nuevas sin recargar
    return () => clearInterval(t);
  }, [cargar]);

  if (!persona) return <p>Entra desde el <Link className="text-menta underline" href="/">inicio</Link>.</p>;
  const q = `?persona=${encodeURIComponent(persona)}`;

  const revocarYRecargar = (jti: string) => revocar(jti).then(cargar).catch((e) => setError(e.message));

  return (
    <>
      <Encabezado titulo="Mis constancias" volver={`/historial${q}`} />
      <p className="aparecer -mt-3 mb-5 text-tenue">Tú decides quién ve tu historial. Revisa quién lo verificó y revócalo cuando quieras.</p>
      {error && <p className="text-red-400">{error}</p>}
      {!lista && !error && <p className="text-tenue">Cargando…</p>}
      {lista?.length === 0 && (
        <Tarjeta className="text-center">
          <p className="text-4xl">📭</p>
          <p className="mt-2">Aún no emitiste constancias.</p>
          <Link href={`/compartir${q}`} className="mt-3 inline-block font-semibold text-menta">Compartir mi historial ›</Link>
        </Tarjeta>
      )}
      <div className="space-y-3">
        {lista?.map((c) => {
          const [etiqueta, color] = ESTADO[c.estado];
          return (
            <Tarjeta key={c.jti}>
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm">{folio(c.jti)}</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>{etiqueta}</span>
              </div>
              <p className="mt-2 text-sm text-tenue">
                Emitida {fecha(c.iat)} · vence {fecha(c.exp)} · {c.hechos.length} {c.hechos.length === 1 ? "dato" : "datos"}
              </p>
              <p className="mt-3 flex items-center gap-2">
                <span className="text-xl">{c.verificaciones ? "👁️" : "🕓"}</span>
                {c.verificaciones
                  ? `Verificada ${c.verificaciones} ${c.verificaciones === 1 ? "vez" : "veces"} · última ${hora(c.ultima_verificacion!)}`
                  : "Nadie la verificó todavía"}
              </p>
              {c.estado === "vigente" && (
                <Boton secundario onClick={() => revocarYRecargar(c.jti)} className="mt-4 border-red-500/60 py-2.5 text-red-400">
                  Revocar
                </Boton>
              )}
            </Tarjeta>
          );
        })}
      </div>
    </>
  );
}

export default function Page() {
  return (
    <Pantalla>
      <Suspense fallback={<p className="text-tenue">Cargando…</p>}>
        <Lista />
      </Suspense>
    </Pantalla>
  );
}
