import type { Metadata } from "next";
import {
  CatalogClient,
  type CatalogInitialFilters,
} from "@/components/CatalogClient";
import { getAllCatalogProducts, getCategories } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Catálogo completo",
  description:
    "Explora todos los productos de Danilore Store: joyería en acero, regalos para pareja, peluches, juegos y tecnología con envío a todo el Perú.",
};

interface CatalogPageProps {
  searchParams: Promise<CatalogInitialFilters>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const [categories, products, resolvedParams] = await Promise.all([
    getCategories(),
    getAllCatalogProducts(),
    searchParams,
  ]);

  const filterKey = `${resolvedParams.categoria ?? ""}|${resolvedParams.q ?? ""}|${resolvedParams.orden ?? ""}|${resolvedParams.stock ?? ""}|${resolvedParams.oferta ?? ""}|${resolvedParams.precio ?? ""}`;

  return (
    <CatalogClient
      key={filterKey}
      categories={categories}
      products={products}
      initialFilters={resolvedParams}
    />
  );
}
