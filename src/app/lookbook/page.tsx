import type { Metadata } from "next";
import { LookbookClient } from "@/components/LookbookClient";
import { getLookbookBootstrap } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Lookbook — Mira el look | Danilore Store",
  description:
    "Seis looks estilizados de pies a cabeza. Toca un marcador para inspeccionar cada prenda y llevar el look completo con 10% de ahorro.",
};

interface LookbookPageProps {
  searchParams: Promise<{ look?: string; stand?: string }>;
}

export default async function LookbookPage({
  searchParams,
}: LookbookPageProps) {
  const [{ look, stand }, data] = await Promise.all([
    searchParams,
    getLookbookBootstrap(),
  ]);

  return <LookbookClient initialData={data} initialLookId={look ?? stand} />;
}
