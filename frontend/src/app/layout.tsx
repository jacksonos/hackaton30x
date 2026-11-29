import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Historial sin fronteras",
  description: "Constancia verificable de historial de remesas (datos simulados)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="fixed inset-x-0 top-0 z-10 bg-amber-100 py-1 text-center text-xs font-medium text-amber-900">
          Datos simulados para demo
        </div>
        <div className="pt-8">{children}</div>
      </body>
    </html>
  );
}
