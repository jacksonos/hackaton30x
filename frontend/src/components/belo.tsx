import Link from "next/link";

/** Piezas visuales que imitan la app de belo. Sin lógica. */

export function Pantalla({ children, conBarra = false }: { children: React.ReactNode; conBarra?: boolean }) {
  return <main className={`mx-auto min-h-dvh max-w-md px-5 pt-10 ${conBarra ? "pb-28" : "pb-10"}`}>{children}</main>;
}

export function Encabezado({ titulo, volver }: { titulo: string; volver: string }) {
  return (
    <header className="aparecer mb-6">
      <Link href={volver} aria-label="Volver" className="-ml-2 inline-flex size-10 items-center justify-center text-2xl">
        <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </Link>
      <h1 className="mt-3 text-[28px] font-bold leading-tight">{titulo}</h1>
    </header>
  );
}

export function Tarjeta({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`aparecer rounded-2xl border border-borde bg-tarjeta p-4 ${className}`}>{children}</section>;
}

const PRINCIPAL =
  "block w-full rounded-full bg-menta py-4 text-center text-lg font-semibold text-black transition active:scale-[0.98] disabled:opacity-40";
const SECUNDARIO =
  "block w-full rounded-full border border-borde py-3.5 text-center font-semibold transition active:scale-[0.98] disabled:opacity-40";

export function Boton({ secundario, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { secundario?: boolean }) {
  return <button {...p} className={`${secundario ? SECUNDARIO : PRINCIPAL} ${p.className ?? ""}`} />;
}

export function BotonLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className={PRINCIPAL}>{children}</Link>;
}

/** Barra inferior fija para la acción principal de la pantalla. */
export function BarraAccion({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-fondo via-fondo to-transparent px-5 pt-6 pb-6">
      <div className="mx-auto max-w-md">{children}</div>
    </div>
  );
}

export function Fila({ icono, titulo, detalle, extra }: { icono: string; titulo: string; detalle?: string; extra?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 py-3">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-tarjeta-alta text-xl">{icono}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{titulo}</p>
        {detalle && <p className="text-sm text-tenue">{detalle}</p>}
      </div>
      {extra}
    </div>
  );
}

export function Chip({ children }: { children: React.ReactNode }) {
  return <span className="shrink-0 rounded-full bg-tarjeta-alta px-2.5 py-1 text-xs text-tenue">{children}</span>;
}

export function Tile({ icono, texto, href, nuevo }: { icono: string; texto: string; href?: string; nuevo?: boolean }) {
  const cuerpo = (
    <>
      <span className="relative flex size-16 items-center justify-center rounded-2xl border border-borde bg-tarjeta text-3xl">
        {icono}
        {nuevo && (
          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-menta px-2 text-[11px] font-bold text-black">
            Nuevo
          </span>
        )}
      </span>
      <span className="text-center text-[13px] leading-tight text-neutral-200">{texto}</span>
    </>
  );
  const clase = "flex w-full flex-col items-center gap-2";
  return href ? (
    <Link href={href} className={`${clase} transition active:scale-95`}>{cuerpo}</Link>
  ) : (
    <div className={`${clase} opacity-60`} aria-disabled>{cuerpo}</div>
  );
}

/** Ícono por hecho, para las filas del historial. */
export const ICONO_HECHO: Record<string, string> = {
  antiguedad_meses: "📅",
  envios_total: "📤",
  frecuencia_envio_dias: "🔁",
  regularidad_pct: "✅",
  corredor: "🌎",
  meses_con_ingresos: "💼",
  monto_promedio_envio_usd: "💵",
  saldo_promedio_usd: "🏦",
};
