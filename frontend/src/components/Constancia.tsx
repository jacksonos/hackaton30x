import { QRCodeSVG } from "qrcode.react";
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
export function Constancia({ payload: p, enlace, className = "" }: { payload: Payload; enlace: string; className?: string }) {
  const hechos = p.hechos as Hecho[];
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

      <footer className="mt-5 flex gap-4 border-t border-neutral-300 pt-4">
        <QRCodeSVG value={enlace} size={96} level="L" className="shrink-0" />
        <div className="space-y-1 text-[11px] text-neutral-600">
          <p className="font-sans font-semibold text-neutral-900">Verificación</p>
          <p>Escanee el código. La firma digital de belo (Ed25519) prueba que el documento no fue alterado y muestra si sigue vigente o fue revocado.</p>
          <p>No es un score ni una garantía de crédito: la decisión corresponde a la entidad.</p>
        </div>
      </footer>
      <p className="mt-3 text-center font-sans text-[10px] font-bold uppercase tracking-widest text-red-700">
        Datos simulados · demostración del hackatón
      </p>
    </article>
  );
}
