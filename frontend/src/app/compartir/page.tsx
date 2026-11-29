"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { Suspense, useEffect, useState } from "react";
import { emitir, listarPersonas, obtenerHechos, pedirSeleccion, revocar } from "@/lib/api";
import { formatearHecho } from "@/lib/formato";
import type { EmitirOut, Hecho, SeleccionOut } from "@/lib/tipos";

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

  useEffect(() => {
    if (!persona) return;
    obtenerHechos(persona).then((r) => setHechos(r.hechos)).catch((e) => setError(e.message));
    listarPersonas().then((l) => setNombre(l.find((p) => p.id === persona)?.nombre ?? "")).catch(() => {});
  }, [persona]);

  if (!persona) return <p>Elige una persona desde el <Link className="underline" href="/">inicio</Link>.</p>;
  if (!hechos) return error ? <p className="text-red-700">{error}</p> : <p>Cargando…</p>;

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
        <h1 className="text-2xl font-semibold">Tu constancia</h1>
        {revocada ? (
          <p role="status" className="rounded bg-red-100 p-3 text-red-900">
            Constancia revocada. El prestamista verá «revocada» al verificar.
          </p>
        ) : (
          <>
            <div className="flex justify-center rounded border border-gray-300 bg-white p-4">
              <QRCodeSVG value={enlace} size={240} level="L" />
            </div>
            <p className="text-sm">Vence: {new Date(constancia.exp * 1000).toLocaleDateString("es-PE", { dateStyle: "long" })}</p>
            <input readOnly value={enlace} onFocus={(e) => e.currentTarget.select()} className="w-full rounded border border-gray-300 p-2 text-xs" aria-label="Enlace de la constancia" />
            <button onClick={copiar} className="w-full rounded border border-gray-400 p-2">
              {copiado ? "¡Copiado!" : "Copiar enlace"}
            </button>
            <button onClick={revocarConstancia} disabled={ocupado} className="w-full rounded border border-red-600 p-2 text-red-700 disabled:opacity-50">
              Revocar constancia
            </button>
          </>
        )}
        {error && <p className="text-red-700">{error}</p>}
        <Link href={`/historial?persona=${encodeURIComponent(persona)}`} className="block text-center underline">
          Volver a mi historial
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-semibold">Compartir mi historial</h1>
      <label className="block">
        <span className="font-medium">¿Qué quieres mostrar?</span>
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          maxLength={500}
          rows={3}
          placeholder="Ej.: quiero mostrar que pago puntual, pero no cuánto mando"
          className="mt-1 w-full rounded border border-gray-300 p-2"
        />
      </label>
      <button onClick={preparar} disabled={ocupado || !texto.trim()} className="w-full rounded bg-blue-700 p-3 font-medium text-white disabled:opacity-50">
        {ocupado && !sel ? "Preparando…" : "Preparar"}
      </button>
      {error && <p role="alert" className="text-red-700">{error}</p>}

      {sel && (
        <>
          <section className="space-y-2">
            <p className="text-sm text-gray-700">{sel.explicacion}</p>
            <p className="font-medium">Revisa y ajusta lo que se compartirá:</p>
            {hechos.map((h) => (
              <label key={h.id} className="flex items-center gap-2 rounded border border-gray-300 p-2">
                <input type="checkbox" checked={marcados.has(h.id)} onChange={() => alternar(h.id)} />
                <span>{formatearHecho(h)}</span>
                {h.sensible && <span className="ml-auto rounded bg-gray-200 px-2 py-0.5 text-xs">privado</span>}
              </label>
            ))}
          </section>

          <section className="rounded border-2 border-dashed border-gray-400 p-3">
            <h2 className="font-medium">Esto verá el prestamista</h2>
            <p className="text-sm">Titular: {nombre || "tu nombre"} (tu nombre y documento ficticios irán en la constancia)</p>
            {elegidos.length === 0 ? (
              <p className="text-sm text-gray-600">No has marcado ningún hecho.</p>
            ) : (
              <ul className="list-inside list-disc">
                {elegidos.map((h) => <li key={h.id}>{formatearHecho(h)}</li>)}
              </ul>
            )}
          </section>

          <button onClick={emitirConstancia} disabled={ocupado || elegidos.length === 0} className="w-full rounded bg-green-700 p-3 font-medium text-white disabled:opacity-50">
            Emitir constancia
          </button>
        </>
      )}
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-4">
      <Suspense fallback={<p>Cargando…</p>}>
        <Compartir />
      </Suspense>
    </main>
  );
}
