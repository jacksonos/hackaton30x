import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Historial sin fronteras",
  description: "Constancia verificable de historial de remesas (datos simulados)",
};

export const viewport: Viewport = { themeColor: "#161616" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${inter.variable} font-sans antialiased`}>
        <div className="fixed inset-x-0 top-0 z-20 flex justify-center pt-1.5">
          <span className="rounded-full bg-amber-300 px-3 py-0.5 text-[11px] font-semibold text-amber-950">
            Datos simulados para demo
          </span>
        </div>
        {children}
      </body>
    </html>
  );
}
