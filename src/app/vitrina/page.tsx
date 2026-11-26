import type { Metadata } from "next";
import { VitrinaShowcaseClient } from "@/components/VitrinaShowcaseClient";
import { getStorefrontBootstrap } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Vitrina — Destacados | Danilore Store",
  description:
    "Explora nuestros productos destacados en vitrina. Toca cualquier diseño para hacer zoom, elegir variante y agregarlo al instante.",
};

interface VitrinaPageProps {
  searchParams: Promise<{ categoria?: string; pieza?: string }>;
}

export default async function VitrinaPage({ searchParams }: VitrinaPageProps) {
  const [{ categoria, pieza }, data] = await Promise.all([
    searchParams,
    getStorefrontBootstrap(),
  ]);

  return (
    <VitrinaShowcaseClient
      initialData={data}
      initialCategory={categoria}
      initialPiece={pieza}
    />
  );
}
