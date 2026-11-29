"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BarraAccion, BotonLink, Chip, Encabezado, Fila, ICONO_HECHO, Pantalla, Tarjeta } from "@/components/belo";
import { obtenerActividad, obtenerHechos, pedirCoach } from "@/lib/api";
import { formatearHecho } from "@/lib/formato";
import type { ActividadMes, CoachOut, Hecho } from "@/lib/tipos";

function Historial() {
  const persona = useSearchParams().get("persona");
  const [hechos, setHechos] = useState<Hecho[] | null>(null);
  const [coach, setCoach] = useState<CoachOut | null | "error">(null);
  const [error, setError] = useState<string | null>(null);
  const [actividad, setActividad] = useState<ActividadMes[] | null>(null);

  useEffect(() => {
    if (!persona) return;
    obtenerHechos(persona).then((r) => setHechos(r.hechos)).catch((e) => setError(e.message));
    pedirCoach(persona).then(setCoach).catch(() => setCoach("error"));
    obtenerActividad(persona).then(setActividad).catch(() => {});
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
          {actividad && actividad.length > 0 && <LineaDeTiempo meses={actividad} />}

          <p className="aparecer mt-6 mb-2 text-xs font-medium uppercase tracking-[0.25em] text-tenue">Lo que dicen tus envíos</p>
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

          <Link href={`/constancias${q}`} className="aparecer mt-4 flex items-center gap-4 rounded-2xl border border-borde bg-tarjeta p-4 transition active:scale-[0.98]">
            <span className="flex size-12 items-center justify-center rounded-full bg-tarjeta-alta text-xl">📄</span>
            <span className="flex-1">
              <span className="block font-semibold">Mis constancias</span>
              <span className="block text-sm text-tenue">Quién las verificó · revocar</span>
            </span>
            <span className="text-xl text-menta">›</span>
          </Link>

          <BarraAccion>
            <BotonLink href={`/compartir${q}`}>Compartir mi historial</BotonLink>
          </BarraAccion>
        </>
      )}
    </>
  );
}

const MES = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

/** Barras de envíos por mes; el punto indica que ese mes hubo ingresos. */
function LineaDeTiempo({ meses }: { meses: ActividadMes[] }) {
  const max = Math.max(...meses.map((m) => m.envios), 1);
  const conEnvio = meses.filter((m) => m.envios > 0).length;
  return (
    <Tarjeta>
      <div className="flex items-baseline justify-between">
        <h2 className="font-semibold">Tus envíos mes a mes</h2>
        <span className="text-sm text-menta">{conEnvio} de {meses.length} meses</span>
      </div>
      <div className="mt-4 flex h-24 items-end gap-1" role="img" aria-label={`Envíos en ${conEnvio} de ${meses.length} meses`}>
        {meses.map((m, i) => (
          <div key={m.mes} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full origin-bottom rounded-t bg-menta [animation:aparecer_.4s_ease-out_both]"
              style={{ height: m.envios ? `${(m.envios / max) * 64}px` : "4px", animationDelay: `${i * 40}ms`, opacity: m.envios ? 1 : 0.15 }}
              title={`${m.mes}: ${m.envios} envíos`}
            />
            <span className={`size-1.5 rounded-full ${m.ingreso ? "bg-sky-400" : "bg-transparent"}`} />
            <span className="text-[10px] text-tenue">{MES[Number(m.mes.slice(5)) - 1]}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 flex gap-4 text-xs text-tenue">
        <span><span className="mr-1 inline-block size-2 rounded-sm bg-menta" />Envíos</span>
        <span><span className="mr-1 inline-block size-1.5 rounded-full bg-sky-400" />Mes con ingresos</span>
      </p>
    </Tarjeta>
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
