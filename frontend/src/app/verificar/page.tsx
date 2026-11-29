"use client";

import { useCallback, useEffect, useState } from "react";
import { formatearHecho } from "@/lib/formato";
import { evaluarPreaprobacion } from "@/lib/preaprobacion";
import type { Hecho } from "@/lib/tipos";
import { verificarConstancia, type ResultadoVerificacion } from "@/lib/verificar";

const EMISORES = (process.env.NEXT_PUBLIC_TRUSTED_ISSUERS ?? "http://localhost:8000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// El JWKS cambia rara vez: se guarda tras la primera descarga para que una caída
// posterior del emisor afecte solo al estado de revocación (amarillo), no a la firma.
const jwksEnCache = new Map<string, unknown>();
const fetchConCache: typeof fetch = async (url, init) => {
  const u = String(url);
  if (!u.endsWith("/.well-known/jwks.json")) return fetch(url, init);
  if (!jwksEnCache.has(u)) {
    const res = await fetch(url, init);
    if (!res.ok) return res;
    jwksEnCache.set(u, await res.json());
  }
  return new Response(JSON.stringify(jwksEnCache.get(u)), { status: 200 });
};

type Estado = { fase: "cargando" } | { fase: "sin_token" } | { fase: "listo"; r: ResultadoVerificacion };

type Banner = { color: "verde" | "amarillo" | "rojo"; texto: string };

function banner(r: ResultadoVerificacion): Banner {
  if (r.firma === "invalida") return { color: "rojo", texto: "✗ Firma inválida: la constancia fue alterada o no se pudo verificar" };
  if (r.firma === "emisor_no_confiable") return { color: "rojo", texto: "✗ Emisor no confiable: este verificador no reconoce a quien la firmó" };
  if (r.firma === "malformada") return { color: "rojo", texto: "✗ Constancia malformada: el enlace no contiene una constancia válida" };
  if (r.estado === "vencida") return { color: "rojo", texto: "✗ Constancia vencida (la firma es válida, pero ya no está vigente)" };
  if (r.estado === "revocada") return { color: "rojo", texto: "✗ Constancia revocada por la persona titular" };
  if (r.estado === "no_verificado") return { color: "amarillo", texto: "Firma válida · estado de revocación no verificado" };
  return { color: "verde", texto: "✓ Firma de belo válida · vigente" };
}

const COLORES: Record<Banner["color"], string> = {
  verde: "bg-green-100 text-green-900 border-green-400",
  amarillo: "bg-yellow-100 text-yellow-900 border-yellow-400",
  rojo: "bg-red-100 text-red-900 border-red-400",
};

const ETIQUETA_REQUERIDO: Record<string, string> = {
  antiguedad_meses: "antigüedad en meses",
  regularidad_pct: "envíos puntuales",
};

const fecha = (seg: number) => new Date(seg * 1000).toLocaleDateString("es-PE", { dateStyle: "long" });

export default function Verificar() {
  const [estado, setEstado] = useState<Estado>({ fase: "cargando" });

  const verificar = useCallback(async () => {
    const jws = window.location.hash.slice(1);
    if (!jws) return setEstado({ fase: "sin_token" });
    setEstado({ fase: "cargando" });
    setEstado({ fase: "listo", r: await verificarConstancia(jws, EMISORES, fetchConCache) });
  }, []);

  useEffect(() => {
    verificar();
    window.addEventListener("hashchange", verificar);
    return () => window.removeEventListener("hashchange", verificar);
  }, [verificar]);

  return (
    <main className="mx-auto max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Verificar constancia</h1>
      <p className="rounded border border-gray-300 bg-gray-100 px-3 py-1 text-sm">
        Datos simulados: demostración del hackatón, no son datos reales.
      </p>

      {estado.fase === "cargando" && <p>Verificando…</p>}
      {estado.fase === "sin_token" && <p>Abre este enlace desde el QR de una constancia.</p>}
      {estado.fase === "listo" && <Resultado r={estado.r} />}

      <button onClick={verificar} className="rounded border border-gray-400 px-3 py-1 text-sm">
        Volver a verificar
      </button>
    </main>
  );
}

function Resultado({ r }: { r: ResultadoVerificacion }) {
  const b = banner(r);
  const p = r.payload;
  const hechos: Hecho[] = (p?.hechos ?? []).map((h) => ({ ...h, sensible: false }));
  const vigenteOIncierta = r.estado === "vigente" || r.estado === "no_verificado";
  const pre = evaluarPreaprobacion(hechos);

  return (
    <>
      <div role="status" className={`rounded border p-3 font-medium ${COLORES[b.color]}`}>
        {b.texto}
      </div>

      {p && (
        <>
          <section className="space-y-1">
            <h2 className="font-semibold">Titular</h2>
            <p>{p.titular.nombre}</p>
            <p>{p.titular.documento}</p>
            <p className="text-sm text-gray-600">Coteje estos datos con la persona presente.</p>
          </section>

          <section className="space-y-1 text-sm">
            <p>Emisor: {p.iss}</p>
            <p>Emitida: {fecha(p.iat)} · Vence: {fecha(p.exp)}</p>
          </section>

          <section>
            <h2 className="font-semibold">Hechos compartidos</h2>
            <ul className="list-inside list-disc">
              {hechos.map((h) => (
                <li key={h.id}>{formatearHecho(h)}</li>
              ))}
            </ul>
          </section>

          <section className="rounded border-2 border-dashed border-gray-400 p-3">
            <h2 className="font-semibold">Simulación de Cooperativa Andina (no es de belo)</h2>
            {!vigenteOIncierta ? (
              <p>No se evalúa: la constancia no está vigente.</p>
            ) : pre.resultado === "preaprobado" ? (
              <p>Pre-aprobado hasta S/ {pre.montoSoles.toLocaleString("es-PE")} (simulado).</p>
            ) : pre.resultado === "no_preaprobado" ? (
              <p>No pre-aprobado con los hechos compartidos (simulado).</p>
            ) : (
              <p>La persona no compartió: {pre.faltantes.map((f) => ETIQUETA_REQUERIDO[f] ?? f).join(", ")}.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}
