import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { formatPEN } from "@/lib/format";
import {
  getAllProductSlugs,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/supabase/queries";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variante?: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Pieza no encontrada",
    };
  }

  const formattedPrice = formatPEN(product.price_cents);
  return {
    title: `${product.name} (${formattedPrice})`,
    description: `${product.subtitle}. ${product.description}`,
    openGraph: {
      title: `${product.name} — ${formattedPrice} | Danilore Store`,
      description: product.description,
      images: [
        {
          url: product.image_url,
          width: 1024,
          height: 1024,
          alt: product.image_alt,
        },
      ],
    },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: ProductPageProps) {
  const [{ slug }, { variante }] = await Promise.all([params, searchParams]);
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const { standLook, standCompanions, categoryPeers } =
    await getRelatedProducts(product);

  return (
    <ProductDetailClient
      product={product}
      initialVariantId={variante}
      standLook={standLook}
      standCompanions={standCompanions}
      categoryPeers={categoryPeers}
    />
  );
}
