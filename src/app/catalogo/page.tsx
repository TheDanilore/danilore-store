import type { Metadata } from "next";
import {
  CatalogClient,
  type CatalogInitialFilters,
} from "@/components/CatalogClient";
import { getAllCatalogProducts, getCategories } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Catálogo completo",
  description:
    "Explora todas las piezas curadas de Danilore Store: moda contemporánea, calzado técnico, accesorios y objetos de estudio con envío en Lima y todo el Perú.",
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

  return (
    <CatalogClient
      categories={categories}
      products={products}
      initialFilters={resolvedParams}
    />
  );
}
