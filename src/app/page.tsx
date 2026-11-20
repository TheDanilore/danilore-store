import { redirect } from "next/navigation";
import { HomeShowcaseClient } from "@/components/HomeShowcaseClient";
import {
  getAllCatalogProducts,
  getCategories,
  getHeroLooks,
} from "@/lib/supabase/queries";

interface HomePageProps {
  searchParams: Promise<{
    categoria?: string;
    q?: string;
    orden?: string;
    stand?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;

  // Redirect legacy catalog filter URLs on "/" to the dedicated "/catalogo" route
  if (resolvedParams.categoria || resolvedParams.q || resolvedParams.orden) {
    const qs = new URLSearchParams();
    if (resolvedParams.categoria) qs.set("categoria", resolvedParams.categoria);
    if (resolvedParams.q) qs.set("q", resolvedParams.q);
    if (resolvedParams.orden) qs.set("orden", resolvedParams.orden);
    redirect(`/catalogo?${qs.toString()}`);
  }

  const [categories, allProducts, heroLooks] = await Promise.all([
    getCategories(),
    getAllCatalogProducts(),
    getHeroLooks(),
  ]);

  return (
    <HomeShowcaseClient
      categories={categories}
      allProducts={allProducts}
      heroLooks={heroLooks}
      initialStandId={resolvedParams.stand}
    />
  );
}
