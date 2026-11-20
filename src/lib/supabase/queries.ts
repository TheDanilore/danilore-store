import {
  MOCK_CATEGORIES,
  MOCK_HERO_LOOKS,
  MOCK_PRODUCT_IMAGES,
  MOCK_PRODUCTS,
  MOCK_RUNWAY_LOOKS,
  MOCK_VARIANTS,
} from "@/data/catalog";
import type {
  CategoryRow,
  HeroLook,
  ProductImageRow,
  ProductWithDetails,
  StorefrontBootstrap,
} from "@/types/database";

function hydrateProducts(): ProductWithDetails[] {
  const categoryById = new Map(MOCK_CATEGORIES.map((c) => [c.id, c]));
  const variantsByProduct = new Map<string, typeof MOCK_VARIANTS>();
  const imagesByProduct = new Map<string, ProductImageRow[]>();

  for (const variant of MOCK_VARIANTS) {
    const list = variantsByProduct.get(variant.product_id) ?? [];
    list.push(variant);
    variantsByProduct.set(variant.product_id, list);
  }

  for (const img of MOCK_PRODUCT_IMAGES) {
    const list = imagesByProduct.get(img.product_id) ?? [];
    list.push(img);
    imagesByProduct.set(img.product_id, list);
  }

  return MOCK_PRODUCTS.map((product) => {
    const category = categoryById.get(product.category_id);
    if (!category) {
      throw new Error(
        `Missing category ${product.category_id} for ${product.id}`
      );
    }

    const rawGallery = [...(imagesByProduct.get(product.id) ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order
    );
    const gallery: ProductImageRow[] =
      rawGallery.length > 0
        ? rawGallery
        : [
            {
              id: `img-base-${product.id}`,
              product_id: product.id,
              variant_id: null,
              image_url: product.image_url,
              image_alt: product.image_alt,
              caption: null,
              sort_order: 1,
            },
          ];

    return {
      ...product,
      category,
      variants: variantsByProduct.get(product.id) ?? [],
      gallery,
    };
  });
}

/**
 * Data-access layer ready to swap for `@supabase/supabase-js` queries in Fase 2.
 */
export async function getCategories(): Promise<CategoryRow[]> {
  return [...MOCK_CATEGORIES].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getFeaturedProducts(): Promise<ProductWithDetails[]> {
  return hydrateProducts()
    .filter((p) => p.is_featured)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function getAllCatalogProducts(): Promise<ProductWithDetails[]> {
  return hydrateProducts().sort((a, b) => a.sort_order - b.sort_order);
}

export async function getAllProductSlugs(): Promise<string[]> {
  return MOCK_PRODUCTS.map((p) => p.slug);
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithDetails | null> {
  return hydrateProducts().find((p) => p.slug === slug) ?? null;
}

export async function getHeroLooks(): Promise<HeroLook[]> {
  return MOCK_HERO_LOOKS;
}

export async function getRunwayLooks(): Promise<HeroLook[]> {
  return MOCK_RUNWAY_LOOKS;
}

export async function getAllBundleLooks(): Promise<HeroLook[]> {
  return [...MOCK_HERO_LOOKS, ...MOCK_RUNWAY_LOOKS];
}

export async function getRelatedProducts(product: ProductWithDetails): Promise<{
  standLook: HeroLook | null;
  standCompanions: ProductWithDetails[];
  categoryPeers: ProductWithDetails[];
}> {
  const all = hydrateProducts();
  const byId = new Map(all.map((p) => [p.id, p]));
  const allLooks = [...MOCK_RUNWAY_LOOKS, ...MOCK_HERO_LOOKS];

  const standLook =
    allLooks.find((look) =>
      look.pins.some((pin) => pin.product_id === product.id)
    ) ?? null;

  const standCompanions = standLook
    ? standLook.pins
        .map((pin) => byId.get(pin.product_id))
        .filter((p): p is ProductWithDetails => p !== undefined)
        .filter((p) => p.id !== product.id)
    : [];

  const excludedIds = new Set([
    product.id,
    ...standCompanions.map((p) => p.id),
  ]);

  const categoryPeers = all
    .filter(
      (p) => p.category_id === product.category_id && !excludedIds.has(p.id)
    )
    .concat(
      all.filter(
        (p) => p.category_id !== product.category_id && !excludedIds.has(p.id)
      )
    )
    .slice(0, 4);

  return { standLook, standCompanions, categoryPeers };
}

export async function getStorefrontBootstrap(): Promise<StorefrontBootstrap> {
  const [categories, products, heroLooks] = await Promise.all([
    getCategories(),
    getFeaturedProducts(),
    getHeroLooks(),
  ]);

  return { categories, products, heroLooks };
}

export async function getLookbookBootstrap(): Promise<StorefrontBootstrap> {
  const [categories, heroLooks] = await Promise.all([
    getCategories(),
    getRunwayLooks(),
  ]);

  return {
    categories,
    products: hydrateProducts().sort((a, b) => a.sort_order - b.sort_order),
    heroLooks,
  };
}
