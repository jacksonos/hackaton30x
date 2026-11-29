"use client";

import { decodeProtectedHeader } from "jose";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { formatearHecho } from "@/lib/formato";
import type { Hecho, Payload } from "@/lib/tipos";

const fecha = (seg: number) => new Date(seg * 1000).toLocaleDateString("es-PE", { dateStyle: "long" });

/** Folio legible derivado del jti firmado: HSF-XXXX-XXXX. */
export const folio = (jti: string) => {
  const h = jti.replace(/-/g, "").toUpperCase();
  return `HSF-${h.slice(0, 4)}-${h.slice(4, 8)}`;
};

/** Abre el diálogo de impresión del navegador («Guardar como PDF») con el folio como nombre de archivo. */
export function descargarPdf(jti: string) {
  const antes = document.title;
  document.title = `Constancia ${folio(jti)}`;
  window.print();
  document.title = antes;
}

/** Documento formal, idéntico para la persona y para la entidad que lo recibe. Se renderiza solo desde el payload firmado. */
export function Constancia({ payload: p, enlace, jws, className = "" }: { payload: Payload; enlace: string; jws: string; className?: string }) {
  const hechos = p.hechos as Hecho[];
  const [huella, setHuella] = useState("…");
  let kid = "—";
  try {
    kid = decodeProtectedHeader(jws).kid ?? "—";
  } catch {}

  // Huella SHA-256 del documento firmado: cualquier cambio en el token la altera.
  useEffect(() => {
    crypto.subtle
      ?.digest("SHA-256", new TextEncoder().encode(jws))
      .then((b) => {
        const hex = [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
        setHuella(hex.slice(0, 32).match(/.{4}/g)!.join(" "));
      })
      .catch(() => setHuella("no disponible"));
  }, [jws]);
  return (
    <article className={`imprimible relative overflow-hidden rounded-lg bg-white p-6 font-serif text-[13px] leading-snug text-neutral-900 shadow-2xl ${className}`}>
      <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center text-5xl font-black tracking-widest text-red-600/10 [transform:rotate(-30deg)]">
        DATOS SIMULADOS
      </span>

      <header className="flex items-start justify-between border-b-2 border-neutral-900 pb-3">
        <span className="font-sans text-2xl font-extrabold tracking-tight">belo</span>
        <div className="text-right">
          <p className="font-sans text-[11px] font-bold uppercase tracking-wider">Constancia de historial de envíos</p>
          <p className="mt-1 font-mono text-[11px]">Folio {folio(p.jti)}</p>
        </div>
      </header>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[12px]">
        <dt className="text-neutral-500">Emitida</dt><dt className="text-neutral-500">Válida hasta</dt>
        <dd>{fecha(p.iat)}</dd><dd>{fecha(p.exp)}</dd>
      </dl>

      <p className="mt-4">A quien corresponda:</p>
      <p className="mt-2">
        belo hace constar que <b>{p.titular.nombre}</b>, documento <b>{p.titular.documento}</b>, registra en su cuenta
        los siguientes hechos, calculados a partir de su actividad:
      </p>

      <ul className="mt-3 space-y-1.5">
        {hechos.map((h) => {
          const [etiqueta, ...resto] = formatearHecho(h).split(": ");
          return (
            <li key={h.id} className="flex items-baseline gap-1">
              <span>{etiqueta}</span>
              <span className="flex-1 border-b border-dotted border-neutral-400" />
              <b>{resto.join(": ")}</b>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-[12px]">
        Se expide a solicitud de la persona titular, quien eligió qué datos incluir, para presentarla ante la entidad
        financiera de su elección (banco, cooperativa o caja).
      </p>

      <section className="mt-5 rounded border border-neutral-300 bg-neutral-50 p-3 font-sans text-[10.5px] leading-relaxed text-neutral-700">
        <p className="font-semibold uppercase tracking-wider text-neutral-900">Firma electrónica</p>
        <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3">
          <dt>Emisor</dt><dd>belo (emisor de demostración)</dd>
          <dt>Algoritmo</dt><dd>EdDSA · Ed25519</dd>
          <dt>Clave</dt><dd className="font-mono">{kid}</dd>
          <dt>Huella SHA-256</dt><dd className="font-mono">{huella}</dd>
          <dt>Titular del control</dt><dd>la persona titular puede revocarla en cualquier momento</dd>
        </dl>
      </section>

      <footer className="mt-4 flex gap-4 border-t border-neutral-300 pt-4">
        <QRCodeSVG value={enlace} size={96} level="L" className="shrink-0" />
        <div className="space-y-1 text-[11px] text-neutral-600">
          <p className="font-sans font-semibold text-neutral-900">Verificación</p>
          <p>
            Documento emitido electrónicamente. Su autenticidad, vigencia y estado de revocación pueden verificarse
            escaneando este código; la firma prueba que no fue alterado.
          </p>
          <p>No es un score ni una garantía de crédito: la decisión corresponde a la entidad.</p>
        </div>
      </footer>
      <div className="mt-3 flex items-center justify-between font-sans text-[10px] text-neutral-500">
        <span>Folio {folio(p.jti)}</span>
        <span className="font-bold uppercase tracking-widest text-red-700">Datos simulados · demo</span>
        <span>Página 1 de 1</span>
      </div>
    </article>
  );
}
