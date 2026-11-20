import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { LazyCartDrawer } from "@/components/LazyCartDrawer";
import { MotionProvider } from "@/components/MotionProvider";
import { CartProvider } from "@/context/cart-context";
import { CatalogProvider } from "@/context/catalog-context";
import {
  getAllBundleLooks,
  getAllCatalogProducts,
  getCategories,
} from "@/lib/supabase/queries";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Danilore Store — Concept Store Curado en Perú",
    template: "%s | Danilore Store",
  },
  description:
    "Moda contemporánea, calzado técnico, accesorios y objetos de estudio seleccionados para Lima y todo el Perú.",
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "Danilore Store",
    title: "Danilore Store — Concept Store Curado en Perú",
    description:
      "Moda contemporánea, calzado técnico, accesorios y objetos de estudio en S/ PEN.",
  },
};

export const viewport: Viewport = {
  themeColor: "#111113",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const [heroLooks, categories, catalogProducts] = await Promise.all([
    getAllBundleLooks(),
    getCategories(),
    getAllCatalogProducts(),
  ]);

  return (
    <html lang="es" className={`${bricolage.variable} ${instrument.variable}`}>
      <body className="min-h-dvh antialiased">
        <MotionProvider>
          <CatalogProvider categories={categories} products={catalogProducts}>
            <CartProvider heroLooks={heroLooks}>
              {children}
              <LazyCartDrawer />
            </CartProvider>
          </CatalogProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
