import type {
  CartItem,
  CategorySlug,
  ProductDimensionsCm,
  ProductWithDetails,
} from "@/types/database";

export type ShalomPackageTierId = "XXS" | "XS" | "S" | "M" | "L" | "CUSTOM";

export interface ShalomPackageTier {
  id: Exclude<ShalomPackageTierId, "CUSTOM">;
  label: string;
  /** Primary box dimensions in cm [L, W, H] */
  dimensionsCm: [number, number, number];
  /** Optional alternate dimensions (e.g. Shalom XS flat box 32 x 28 x 4 cm) */
  altDimensionsCm?: [number, number, number];
  maxWeightGrams: number;
  maxVolumeCm3: number;
  priceCents: number;
  dimensionsLabel: string;
}

/**
 * Tarifario referencial Shalom (agencia a agencia) según dimensiones y peso máximo.
 * Fuente: https://shalom.com.pe/tarifas/detalle
 */
export const SHALOM_PACKAGE_TIERS: readonly ShalomPackageTier[] = [
  {
    id: "XXS",
    label: "Paquete XXS",
    dimensionsCm: [15, 10, 10],
    maxWeightGrams: 250,
    maxVolumeCm3: 15 * 10 * 10,
    priceCents: 800,
    dimensionsLabel: "15 × 10 × 10 cm",
  },
  {
    id: "XS",
    label: "Paquete XS",
    dimensionsCm: [20, 15, 12],
    altDimensionsCm: [32, 28, 4],
    maxWeightGrams: 500,
    maxVolumeCm3: 20 * 15 * 12,
    priceCents: 1000,
    dimensionsLabel: "20 × 15 × 12 cm",
  },
  {
    id: "S",
    label: "Paquete S",
    dimensionsCm: [30, 20, 12],
    maxWeightGrams: 2000,
    maxVolumeCm3: 30 * 20 * 12,
    priceCents: 1200,
    dimensionsLabel: "30 × 20 × 12 cm",
  },
  {
    id: "M",
    label: "Paquete M",
    dimensionsCm: [30, 24, 20],
    maxWeightGrams: 5000,
    maxVolumeCm3: 30 * 24 * 20,
    priceCents: 1500,
    dimensionsLabel: "30 × 24 × 20 cm",
  },
  {
    id: "L",
    label: "Paquete L",
    dimensionsCm: [42, 30, 23],
    maxWeightGrams: 10000,
    maxVolumeCm3: 42 * 30 * 23,
    priceCents: 1800,
    dimensionsLabel: "42 × 30 × 23 cm",
  },
] as const;

export const SHALOM_XXS_TIER = SHALOM_PACKAGE_TIERS[0];

const PACKING_FILL_RATIO = 0.85;

const FALLBACK_SPECS_BY_CATEGORY: Record<
  CategorySlug,
  { weight_grams: number; dimensions_cm: ProductDimensionsCm }
> = {
  moda: {
    weight_grams: 600,
    dimensions_cm: { length: 28, width: 20, height: 8 },
  },
  calzado: {
    weight_grams: 1300,
    dimensions_cm: { length: 33, width: 24, height: 12 },
  },
  accesorios: {
    weight_grams: 90,
    dimensions_cm: { length: 12, width: 9, height: 3 },
  },
  objetos: {
    weight_grams: 450,
    dimensions_cm: { length: 22, width: 16, height: 10 },
  },
};

export interface CartShippingEvaluation {
  isEmpty: boolean;
  totalWeightGrams: number;
  totalVolumeCm3: number;
  fitsInXXS: boolean;
  xxsBlockReason: "weight" | "dimensions" | "volume" | null;
  xxsStatusSummary: string;
  remainingXXSGrams: number;
  oversizedXXSProductNames: string[];
  tier: ShalomPackageTierId;
  tierLabel: string;
  shippingCents: number | null;
  maxWeightGrams: number | null;
  boxDimensionsLabel: string;
}

export interface SingleProductShippingEstimate {
  tier: ShalomPackageTierId;
  tierLabel: string;
  priceCents: number | null;
  fitsInXXS: boolean;
  weightGrams: number;
}

/**
 * Returns valid shipping specs for a product, falling back cleanly for legacy localStorage snapshots.
 */
export function getProductShippingSpecs(
  product: Pick<ProductWithDetails, "weight_grams" | "dimensions_cm" | "category">
): { weightGrams: number; dimensions: ProductDimensionsCm } {
  const categorySlug = product.category?.slug ?? "objetos";
  const fallback =
    FALLBACK_SPECS_BY_CATEGORY[categorySlug] ?? FALLBACK_SPECS_BY_CATEGORY.objetos;

  const weightGrams =
    typeof product.weight_grams === "number" &&
    Number.isFinite(product.weight_grams) &&
    product.weight_grams > 0
      ? product.weight_grams
      : fallback.weight_grams;

  const dims = product.dimensions_cm;
  const hasValidDims =
    dims &&
    typeof dims.length === "number" &&
    typeof dims.width === "number" &&
    typeof dims.height === "number" &&
    dims.length > 0 &&
    dims.width > 0 &&
    dims.height > 0;

  return {
    weightGrams,
    dimensions: hasValidDims ? dims : fallback.dimensions_cm,
  };
}

function sortDesc(triple: [number, number, number]): [number, number, number] {
  return [...triple].sort((a, b) => b - a) as [number, number, number];
}

function itemFitsBoxDimensions(
  dims: ProductDimensionsCm,
  boxDims: [number, number, number]
): boolean {
  const [i1, i2, i3] = sortDesc([dims.length, dims.width, dims.height]);
  const [b1, b2, b3] = sortDesc(boxDims);
  return i1 <= b1 && i2 <= b2 && i3 <= b3;
}

function itemFitsTierDimensions(
  dims: ProductDimensionsCm,
  tier: ShalomPackageTier
): boolean {
  if (itemFitsBoxDimensions(dims, tier.dimensionsCm)) return true;
  if (tier.altDimensionsCm && itemFitsBoxDimensions(dims, tier.altDimensionsCm)) {
    return true;
  }
  return false;
}

function getEffectiveTierMaxVolume(tier: ShalomPackageTier): number {
  return tier.maxVolumeCm3 * PACKING_FILL_RATIO;
}

export function formatWeightLabel(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    return `${kg.toLocaleString("es-PE", {
      minimumFractionDigits: kg % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })} kg`;
  }
  return `${Math.round(grams)} g`;
}

/**
 * Evaluates a single unit of a product against Shalom package tiers.
 */
export function evaluateSingleProductShipping(
  product: Pick<ProductWithDetails, "weight_grams" | "dimensions_cm" | "category">
): SingleProductShippingEstimate {
  const { weightGrams, dimensions } = getProductShippingSpecs(product);
  const volume = dimensions.length * dimensions.width * dimensions.height;

  for (const tier of SHALOM_PACKAGE_TIERS) {
    if (
      weightGrams <= tier.maxWeightGrams &&
      itemFitsTierDimensions(dimensions, tier) &&
      volume <= tier.maxVolumeCm3
    ) {
      return {
        tier: tier.id,
        tierLabel: tier.label,
        priceCents: tier.priceCents,
        fitsInXXS: tier.id === "XXS",
        weightGrams,
      };
    }
  }

  return {
    tier: "CUSTOM",
    tierLabel: "Carga mayor",
    priceCents: null,
    fitsInXXS: false,
    weightGrams,
  };
}

/**
 * Evaluates whether the entire cart can be shipped in Shalom Paquete XXS (S/ 8.00)
 * and otherwise selects the next matching Shalom tier (XS, S, M, L, or CUSTOM).
 */
export function evaluateCartShipping(items: CartItem[]): CartShippingEvaluation {
  if (items.length === 0) {
    return {
      isEmpty: true,
      totalWeightGrams: 0,
      totalVolumeCm3: 0,
      fitsInXXS: true,
      xxsBlockReason: null,
      xxsStatusSummary: "Envío Shalom desde S/ 8.00 (Paquete XXS hasta 250 g)",
      remainingXXSGrams: SHALOM_XXS_TIER.maxWeightGrams,
      oversizedXXSProductNames: [],
      tier: "XXS",
      tierLabel: SHALOM_XXS_TIER.label,
      shippingCents: 0,
      maxWeightGrams: SHALOM_XXS_TIER.maxWeightGrams,
      boxDimensionsLabel: SHALOM_XXS_TIER.dimensionsLabel,
    };
  }

  let totalWeightGrams = 0;
  let totalVolumeCm3 = 0;
  const parsedItems = items.map((item) => {
    const specs = getProductShippingSpecs(item.product);
    const qty = Math.max(1, item.quantity);
    totalWeightGrams += specs.weightGrams * qty;
    totalVolumeCm3 +=
      specs.dimensions.length *
      specs.dimensions.width *
      specs.dimensions.height *
      qty;
    return { item, ...specs };
  });

  const oversizedXXSProductNames = parsedItems
    .filter(({ dimensions }) => !itemFitsTierDimensions(dimensions, SHALOM_XXS_TIER))
    .map(({ item }) => item.product.name);

  let selectedTier: ShalomPackageTier | null = null;
  for (const tier of SHALOM_PACKAGE_TIERS) {
    const weightOk = totalWeightGrams <= tier.maxWeightGrams;
    const dimsOk = parsedItems.every(({ dimensions }) =>
      itemFitsTierDimensions(dimensions, tier)
    );
    const volumeOk = totalVolumeCm3 <= getEffectiveTierMaxVolume(tier);

    if (weightOk && dimsOk && volumeOk) {
      selectedTier = tier;
      break;
    }
  }

  const fitsInXXS = selectedTier?.id === "XXS";
  const remainingXXSGrams = Math.max(
    0,
    SHALOM_XXS_TIER.maxWeightGrams - totalWeightGrams
  );

  let xxsBlockReason: CartShippingEvaluation["xxsBlockReason"] = null;
  let xxsStatusSummary = "";

  if (fitsInXXS) {
    xxsStatusSummary =
      remainingXXSGrams > 0
        ? `Todo cabe en Paquete XXS (S/ 8.00) · Quedan ${remainingXXSGrams} g disponibles`
        : "Todo cabe en Paquete XXS (S/ 8.00) · Límite exacto de 250 g";
  } else if (oversizedXXSProductNames.length > 0) {
    xxsBlockReason = "dimensions";
    const sampleName = oversizedXXSProductNames[0];
    const extraCount = oversizedXXSProductNames.length - 1;
    xxsStatusSummary =
      extraCount > 0
        ? `No entra en S/ 8.00: ${sampleName} y ${extraCount} más superan ${SHALOM_XXS_TIER.dimensionsLabel}`
        : `No entra en S/ 8.00: ${sampleName} supera ${SHALOM_XXS_TIER.dimensionsLabel}`;
  } else if (totalWeightGrams > SHALOM_XXS_TIER.maxWeightGrams) {
    xxsBlockReason = "weight";
    xxsStatusSummary = `No entra en S/ 8.00: pesa ${formatWeightLabel(
      totalWeightGrams
    )} (máx. 250 g en XXS)`;
  } else {
    xxsBlockReason = "volume";
    xxsStatusSummary = `No entra en S/ 8.00: el volumen conjunto supera la caja XXS (${SHALOM_XXS_TIER.dimensionsLabel})`;
  }

  if (!selectedTier) {
    return {
      isEmpty: false,
      totalWeightGrams,
      totalVolumeCm3,
      fitsInXXS: false,
      xxsBlockReason,
      xxsStatusSummary,
      remainingXXSGrams: 0,
      oversizedXXSProductNames,
      tier: "CUSTOM",
      tierLabel: "Carga mayor (> Paquete L)",
      shippingCents: null,
      maxWeightGrams: null,
      boxDimensionsLabel: "> 42 × 30 × 23 cm / 10 kg",
    };
  }

  return {
    isEmpty: false,
    totalWeightGrams,
    totalVolumeCm3,
    fitsInXXS,
    xxsBlockReason,
    xxsStatusSummary,
    remainingXXSGrams,
    oversizedXXSProductNames,
    tier: selectedTier.id,
    tierLabel: selectedTier.label,
    shippingCents: selectedTier.priceCents,
    maxWeightGrams: selectedTier.maxWeightGrams,
    boxDimensionsLabel: selectedTier.dimensionsLabel,
  };
}
