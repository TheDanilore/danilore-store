export type CategorySlug = "joyeria" | "regalos" | "juegos" | "tecnologia";

export interface CategoryRow {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  sort_order: number;
  created_at: string;
}

export interface ProductVariantRow {
  id: string;
  product_id: string;
  sku: string;
  label: string;
  color_name: string;
  color_hex: string;
  stock: number;
  is_default: boolean;
}

export interface ProductDimensionsCm {
  length: number;
  width: number;
  height: number;
}

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  material: string;
  origin: string;
  category_id: string;
  price_cents: number;
  compare_at_cents: number | null;
  weight_grams: number;
  dimensions_cm: ProductDimensionsCm;
  image_url: string;
  image_alt: string;
  badge: string | null;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
}

export interface ProductImageRow {
  id: string;
  product_id: string;
  variant_id: string | null;
  image_url: string;
  image_alt: string;
  caption?: string | null;
  sort_order: number;
}

export interface ProductWithDetails extends ProductRow {
  category: CategoryRow;
  variants: ProductVariantRow[];
  gallery: ProductImageRow[];
}

export interface HeroLookPin {
  id: string;
  number: number;
  x_percent: number;
  y_percent: number;
  product_id: string;
  spot_label: string;
}

export interface HeroLook {
  id: string;
  index_label: string;
  title: string;
  headline: string;
  subcopy: string;
  image_url: string;
  image_alt: string;
  bundle_discount_percent: number;
  pins: HeroLookPin[];
}

export interface StorefrontBootstrap {
  categories: CategoryRow[];
  products: ProductWithDetails[];
  heroLooks: HeroLook[];
}

export interface CartItem {
  product: ProductWithDetails;
  variant: ProductVariantRow;
  quantity: number;
}
