import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { Toaster } from "sonner";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const font = Figtree({ subsets: ["latin"], variable: "--font-app" });
const titleFont = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-title" });

export const metadata: Metadata = {
  title: { default: "Portal Inmobiliario", template: "%s | Portal Inmobiliario" },
  description: "Casas, departamentos, terrenos y oficinas en Bolivia, con precios en dólares y bolivianos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${font.variable} ${titleFont.variable}`}>
      <body className="min-h-dvh font-sans">
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <Toaster position="bottom-left" richColors />
      </body>
    </html>
  );
}
