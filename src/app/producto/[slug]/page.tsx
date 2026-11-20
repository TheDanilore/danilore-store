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
  const discountPct =
    product.compare_at_cents && product.compare_at_cents > product.price_cents
      ? Math.round(
          ((product.compare_at_cents - product.price_cents) /
            product.compare_at_cents) *
            100
        )
      : 0;

  return {
    title:
      discountPct > 0
        ? `${product.name} (${formattedPrice} · −${discountPct}%)`
        : `${product.name} (${formattedPrice})`,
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

  const totalStock = product.variants.reduce(
    (sum, v) => sum + Math.max(0, v.stock),
    0
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.gallery.map((g) => g.image_url),
    category: product.category.name,
    material: product.material,
    offers: {
      "@type": "Offer",
      priceCurrency: "PEN",
      price: (product.price_cents / 100).toFixed(2),
      availability:
        totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailClient
        product={product}
        initialVariantId={variante}
        standLook={standLook}
        standCompanions={standCompanions}
        categoryPeers={categoryPeers}
      />
    </>
  );
}
