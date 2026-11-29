"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { decodeJwt } from "jose";
import { Suspense, useEffect, useRef, useState } from "react";
import { BarraAccion, Boton, Chip, Encabezado, ICONO_HECHO, Tarjeta } from "@/components/belo";
import { Constancia, descargarPdf } from "@/components/Constancia";
import { emitir, listarConstancias, listarPersonas, obtenerHechos, pedirPrivacidad, pedirSeleccion, revocar } from "@/lib/api";
import { formatearHecho } from "@/lib/formato";
import type { EmitirOut, Hecho, Payload, PrivacidadOut, SeleccionOut } from "@/lib/tipos";

const SUGERENCIAS = [
  "Quiero mostrar que pago puntual, pero no cuánto mando",
  "Solo mi antigüedad y regularidad",
];

function Compartir() {
  const persona = useSearchParams().get("persona");
  const [hechos, setHechos] = useState<Hecho[] | null>(null);
  const [nombre, setNombre] = useState("");
  const [texto, setTexto] = useState("");
  const [sel, setSel] = useState<SeleccionOut | null>(null);
  const [marcados, setMarcados] = useState<Set<string>>(new Set());
  const [constancia, setConstancia] = useState<EmitirOut | null>(null);
  const [revocada, setRevocada] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [privacidad, setPrivacidad] = useState<PrivacidadOut | "cargando" | null>(null);
  const [verifs, setVerifs] = useState(0);
  const [aviso, setAviso] = useState(false);
  const ultimas = useRef(0);
  const clave = [...marcados].sort().join(",");

  useEffect(() => {
    if (!persona) return;
    obtenerHechos(persona).then((r) => setHechos(r.hechos)).catch((e) => setError(e.message));
    listarPersonas().then((l) => setNombre(l.find((p) => p.id === persona)?.nombre ?? "")).catch(() => {});
  }, [persona]);

  // Asesoría de privacidad: se recalcula (con pausa) cada vez que cambia la selección.
  useEffect(() => {
    if (!persona || !sel || constancia || !clave) return setPrivacidad(null);
    let vigente = true;
    setPrivacidad("cargando");
    const t = setTimeout(() => {
      pedirPrivacidad(persona, clave.split(","))
        .then((r) => vigente && setPrivacidad(r))
        .catch(() => vigente && setPrivacidad(null));
    }, 600);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
  }, [persona, sel, clave, constancia]);

  // Tras emitir: cada 3 s mira si alguien verificó la constancia y avisa.
  useEffect(() => {
    if (!persona || !constancia || revocada) return;
    const t = setInterval(() => {
      listarConstancias(persona)
        .then((l) => {
          const n = l.find((c) => c.jti === constancia.jti)?.verificaciones ?? 0;
          if (n > ultimas.current) {
            setAviso(true);
            setTimeout(() => setAviso(false), 5000);
          }
          ultimas.current = n;
          setVerifs(n);
        })
        .catch(() => {});
    }, 3000);
    return () => clearInterval(t);
  }, [persona, constancia, revocada]);

  if (!persona) return <p>Entra desde el <Link className="text-menta underline" href="/">inicio</Link>.</p>;
  const q = `?persona=${encodeURIComponent(persona)}`;
  if (!hechos) return error ? <p className="text-red-400">{error}</p> : <p className="text-tenue">Cargando…</p>;

  const correr = async (fn: () => Promise<void>) => {
    setOcupado(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Algo salió mal. Intenta de nuevo.");
    } finally {
      setOcupado(false);
    }
  };

  const preparar = () =>
    correr(async () => {
      const r = await pedirSeleccion(persona, texto);
      setSel(r);
      setMarcados(new Set(r.incluir));
    });

  const alternar = (id: string) =>
    setMarcados((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const elegidos = hechos.filter((h) => marcados.has(h.id));
  const enlace = constancia ? `${window.location.origin}/verificar#${constancia.jws}` : "";

  const emitirConstancia = () =>
    correr(async () => {
      setConstancia(await emitir(persona, elegidos.map((h) => h.id)));
      setRevocada(false);
    });

  const revocarConstancia = () =>
    correr(async () => {
      if (constancia) await revocar(constancia.jti);
      setRevocada(true);
    });

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setError("No pudimos copiar el enlace. Selecciónalo y cópialo manualmente.");
    }
  };

  if (constancia) {
    return (
      <>
        <Encabezado titulo="Tu constancia" volver={`/historial${q}`} />
        {revocada ? (
          <Tarjeta className="border-red-500/50 text-center">
            <p className="text-4xl">⛔</p>
            <p role="status" className="mt-2 font-semibold">Constancia revocada</p>
            <p className="mt-1 text-sm text-tenue">El prestamista verá «revocada» al verificarla.</p>
          </Tarjeta>
        ) : (
          <>
            {aviso && (
              <div role="status" className="aparecer fixed inset-x-4 top-9 z-30 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-menta p-4 font-semibold text-black shadow-2xl">
                <span className="text-2xl">🔔</span> Tu constancia acaba de ser verificada
              </div>
            )}
            <p className="aparecer mb-4 flex items-center gap-2 text-menta">
              ✓ Firmada por belo · {verifs === 0 ? "aún no verificada" : `verificada ${verifs} ${verifs === 1 ? "vez" : "veces"}`}
            </p>
            <Constancia className="emitir" payload={decodeJwt(constancia.jws) as unknown as Payload} enlace={enlace} jws={constancia.jws} />
            <p className="aparecer mt-4 text-center text-tenue">Preséntala en tu banco, cooperativa o caja: impresa, en PDF o con el enlace.</p>
            <div className="mt-5 space-y-3">
              <Boton onClick={() => descargarPdf(constancia.jti)}>Descargar PDF</Boton>
              <Boton secundario onClick={copiar}>{copiado ? "¡Enlace copiado!" : "Copiar enlace"}</Boton>
              <Boton secundario onClick={revocarConstancia} disabled={ocupado} className="border-red-500/60 text-red-400">
                Revocar constancia
              </Boton>
            </div>
          </>
        )}
        {error && <p className="mt-3 text-red-400">{error}</p>}
        <Link href={`/constancias${q}`} className="mt-5 block text-center font-semibold text-menta">Ver mis constancias ›</Link>
      </>
    );
  }

  return (
    <>
      <Encabezado titulo="Compartir mi historial" volver={`/historial${q}`} />
      <label className="aparecer block">
        <span className="font-semibold">¿Qué quieres mostrar?</span>
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Cuéntalo con tus palabras"
          className="mt-2 w-full rounded-2xl border border-borde bg-tarjeta p-4 placeholder:text-neutral-500 focus:border-menta focus:outline-none"
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        {SUGERENCIAS.map((s) => (
          <button key={s} onClick={() => setTexto(s)} className="rounded-full border border-borde px-3 py-1.5 text-left text-sm text-tenue active:border-menta">
            {s}
          </button>
        ))}
      </div>
      <Boton secundario onClick={preparar} disabled={ocupado || !texto.trim()} className="mt-4">
        {ocupado && !sel ? "Preparando…" : sel ? "Volver a preparar" : "✨ Preparar selección"}
      </Boton>
      {error && <p role="alert" className="mt-3 text-red-400">{error}</p>}

      {sel && (
        <div className="pb-28">
          <p className="aparecer mt-6 text-tenue">{sel.explicacion}</p>
          <p className="mt-4 mb-2 text-xs font-medium uppercase tracking-[0.25em] text-tenue">Revisa y ajusta</p>
          <Tarjeta className="divide-y divide-borde py-1">
            {hechos.map((h) => {
              const on = marcados.has(h.id);
              return (
                <label key={h.id} className="flex cursor-pointer items-center gap-3 py-3">
                  <span className="text-xl">{ICONO_HECHO[h.id] ?? "•"}</span>
                  <span className={`flex-1 ${on ? "" : "text-tenue line-through"}`}>{formatearHecho(h)}</span>
                  {h.sensible && <Chip>🔒</Chip>}
                  <input type="checkbox" checked={on} onChange={() => alternar(h.id)} className="peer sr-only" />
                  <span className={`relative h-7 w-12 shrink-0 rounded-full transition peer-focus-visible:ring-2 peer-focus-visible:ring-menta ${on ? "bg-menta" : "bg-tarjeta-alta"}`}>
                    <span className={`absolute top-1 size-5 rounded-full bg-white transition-all ${on ? "left-6" : "left-1"}`} />
                  </span>
                </label>
              );
            })}
          </Tarjeta>

          {privacidad && (
            <Tarjeta className="mt-4 border-sky-400/40 bg-gradient-to-br from-sky-950 to-tarjeta">
              <h2 className="font-semibold text-sky-300">🛡️ Antes de emitir: qué revelas</h2>
              {privacidad === "cargando" ? (
                <p className="mt-2 animate-pulse text-tenue">Analizando lo que vas a compartir…</p>
              ) : (
                <p className="aparecer mt-2 leading-relaxed">{privacidad.texto}</p>
              )}
            </Tarjeta>
          )}

          <Tarjeta className="mt-4 border-dashed">
            <h2 className="font-semibold">👀 Esto verá el prestamista</h2>
            <p className="mt-1 text-sm text-tenue">Titular: {nombre || "tu nombre"} (con tu documento ficticio)</p>
            {elegidos.length === 0 ? (
              <p className="mt-2 text-sm text-tenue">No has marcado ningún dato.</p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {elegidos.map((h) => <li key={h.id}>✓ {formatearHecho(h)}</li>)}
              </ul>
            )}
          </Tarjeta>

          <BarraAccion>
            <Boton onClick={emitirConstancia} disabled={ocupado || elegidos.length === 0}>
              {ocupado ? "Firmando…" : "Emitir constancia"}
            </Boton>
          </BarraAccion>
        </div>
      )}
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pt-10 pb-10">
      <Suspense fallback={<p className="text-tenue">Cargando…</p>}>
        <Compartir />
      </Suspense>
    </main>
  );
}
