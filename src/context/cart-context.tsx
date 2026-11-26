"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useCatalog } from "@/context/catalog-context";
import {
  evaluateCartShipping,
  type CartShippingEvaluation,
} from "@/lib/shipping";
import type {
  CartItem,
  HeroLook,
  ProductVariantRow,
  ProductWithDetails,
} from "@/types/database";

const CART_STORAGE_KEY = "danilore-store-cart-v1";

interface StoredCart {
  items: CartItem[];
  orderNote?: string;
}

const EMPTY_CART: StoredCart = { items: [], orderNote: "" };
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: StoredCart = EMPTY_CART;

function readCartSnapshot(): StoredCart {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_CART;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<StoredCart>;
    cachedSnapshot = {
      items: Array.isArray(parsed.items)
        ? parsed.items.filter(
            (i) => i?.product?.id && i?.variant?.id && i.quantity > 0
          )
        : [],
      orderNote: typeof parsed.orderNote === "string" ? parsed.orderNote : "",
    };
    return cachedSnapshot;
  } catch {
    return EMPTY_CART;
  }
}

function writeCartSnapshot(updater: (prev: StoredCart) => StoredCart) {
  const prev = readCartSnapshot();
  const next = updater(prev);
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedSnapshot = next;
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
  } catch {
    cachedSnapshot = next;
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribeCart(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export interface AddItemResult {
  added: boolean;
  atLimit: boolean;
}

export interface AddBundleResult {
  addedCount: number;
  skippedCount: number;
}

interface CartContextValue {
  items: CartItem[];
  orderNote: string;
  setOrderNote: (note: string) => void;
  totalCount: number;
  subtotalCents: number;
  bundleDiscountCents: number;
  productsTotalCents: number;
  shipping: CartShippingEvaluation;
  shippingCents: number;
  finalTotalCents: number;
  appliedBundleLabels: string[];
  isDrawerOpen: boolean;
  hasOpenedDrawer: boolean;
  lastAddedId: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (
    product: ProductWithDetails,
    variant?: ProductVariantRow,
    openBag?: boolean,
    quantity?: number
  ) => AddItemResult;
  addBundle: (
    products: ProductWithDetails[],
    selectedVariantsByProductId?: Record<string, ProductVariantRow>
  ) => AddBundleResult;
  changeVariant: (
    oldVariantId: string,
    newVariant: ProductVariantRow
  ) => { clamped: boolean; merged: boolean };
  updateQuantity: (variantId: string, delta: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  restoreSnapshot: (items: CartItem[], orderNote?: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function resolveDefaultVariant(
  product: ProductWithDetails
): ProductVariantRow | undefined {
  return (
    product.variants.find((v) => v.is_default && v.stock > 0) ??
    product.variants.find((v) => v.stock > 0) ??
    product.variants[0]
  );
}

export function CartProvider({
  children,
  heroLooks = [],
}: {
  children: ReactNode;
  heroLooks?: HeroLook[];
}) {
  const { items: rawItems, orderNote = "" } = useSyncExternalStore(
    subscribeCart,
    readCartSnapshot,
    () => EMPTY_CART
  );
  const { products: catalogProducts } = useCatalog();

  // Rehydrate localStorage items against active catalog and remove obsolete SKUs
  const items = useMemo(() => {
    if (catalogProducts.length === 0 || rawItems.length === 0) return rawItems;
    const byId = new Map(catalogProducts.map((p) => [p.id, p]));
    let changed = false;
    const next: CartItem[] = [];

    for (const item of rawItems) {
      const fresh = byId.get(item.product.id);
      if (!fresh) {
        changed = true;
        continue;
      }

      const matchedVariant =
        fresh.variants.find((v) => v.id === item.variant.id) ??
        resolveDefaultVariant(fresh);

      if (!matchedVariant || matchedVariant.stock <= 0) {
        changed = true;
        continue;
      }

      const clampedQty = Math.min(item.quantity, matchedVariant.stock);
      if (
        matchedVariant.id !== item.variant.id ||
        clampedQty !== item.quantity ||
        item.product.weight_grams !== fresh.weight_grams ||
        item.product.dimensions_cm?.length !== fresh.dimensions_cm?.length ||
        item.product.dimensions_cm?.width !== fresh.dimensions_cm?.width ||
        item.product.dimensions_cm?.height !== fresh.dimensions_cm?.height
      ) {
        changed = true;
        next.push({
          product: fresh,
          variant: matchedVariant,
          quantity: clampedQty,
        });
      } else {
        next.push(item);
      }
    }

    return changed ? next : rawItems;
  }, [rawItems, catalogProducts]);

  const setOrderNote = useCallback((note: string) => {
    writeCartSnapshot((prev) => ({
      ...prev,
      orderNote: note.slice(0, 160),
    }));
  }, []);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  const openDrawer = useCallback(() => {
    setHasOpenedDrawer(true);
    setIsDrawerOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => {
    setIsDrawerOpen((prev) => {
      const next = !prev;
      if (next) setHasOpenedDrawer(true);
      return next;
    });
  }, []);

  const addItem = useCallback(
    (
      product: ProductWithDetails,
      variant?: ProductVariantRow,
      openBag = false,
      quantity = 1
    ): AddItemResult => {
      const targetVariant = variant ?? resolveDefaultVariant(product);
      if (!targetVariant || targetVariant.stock <= 0) {
        return { added: false, atLimit: true };
      }

      const maxStock = Math.max(0, targetVariant.stock);
      const currentQty =
        readCartSnapshot().items.find((i) => i.variant.id === targetVariant.id)
          ?.quantity ?? 0;

      if (currentQty >= maxStock) {
        return { added: false, atLimit: true };
      }

      const delta = Math.max(1, Math.min(quantity, maxStock - currentQty));

      writeCartSnapshot((prev) => {
        const idx = prev.items.findIndex(
          (i) => i.variant.id === targetVariant.id
        );
        if (idx >= 0) {
          const nextItems = [...prev.items];
          const existing = nextItems[idx];
          nextItems[idx] = {
            ...existing,
            quantity: Math.min(existing.quantity + delta, maxStock),
          };
          return { ...prev, items: nextItems };
        }
        return {
          ...prev,
          items: [
            ...prev.items,
            { product, variant: targetVariant, quantity: delta },
          ],
        };
      });

      setLastAddedId(product.id);
      if (openBag) {
        setHasOpenedDrawer(true);
        setIsDrawerOpen(true);
      }
      return { added: true, atLimit: currentQty + delta >= maxStock };
    },
    []
  );

  const addBundle = useCallback(
    (
      products: ProductWithDetails[],
      selectedVariantsByProductId?: Record<string, ProductVariantRow>
    ): AddBundleResult => {
      let addedCount = 0;
      let skippedCount = 0;

      writeCartSnapshot((prev) => {
        const nextItems = [...prev.items];

        for (const product of products) {
          const targetVariant =
            selectedVariantsByProductId?.[product.id] ??
            resolveDefaultVariant(product);
          if (!targetVariant || targetVariant.stock <= 0) {
            skippedCount += 1;
            continue;
          }

          const maxStock = Math.max(0, targetVariant.stock);
          const idx = nextItems.findIndex(
            (i) => i.variant.id === targetVariant.id
          );
          if (idx >= 0) {
            if (nextItems[idx].quantity >= maxStock) {
              skippedCount += 1;
              continue;
            }
            nextItems[idx] = {
              ...nextItems[idx],
              quantity: Math.min(nextItems[idx].quantity + 1, maxStock),
            };
            addedCount += 1;
          } else {
            nextItems.push({ product, variant: targetVariant, quantity: 1 });
            addedCount += 1;
          }
        }

        return { ...prev, items: nextItems };
      });

      if (addedCount > 0) {
        setHasOpenedDrawer(true);
        setIsDrawerOpen(true);
      }
      return { addedCount, skippedCount };
    },
    []
  );

  const changeVariant = useCallback(
    (
      oldVariantId: string,
      newVariant: ProductVariantRow
    ): { clamped: boolean; merged: boolean } => {
      if (oldVariantId === newVariant.id || newVariant.stock <= 0) {
        return { clamped: false, merged: false };
      }

      let clamped = false;
      let merged = false;
      writeCartSnapshot((prev) => {
        const oldItem = prev.items.find((i) => i.variant.id === oldVariantId);
        if (!oldItem) return prev;

        const maxStock = Math.max(0, newVariant.stock);
        const existingTarget = prev.items.find(
          (i) => i.variant.id === newVariant.id
        );
        merged = Boolean(existingTarget);

        const nextItems = existingTarget
          ? prev.items
              .filter((i) => i.variant.id !== oldVariantId)
              .map((i) => {
                if (i.variant.id !== newVariant.id) return i;
                const combined = i.quantity + oldItem.quantity;
                if (combined > maxStock) clamped = true;
                return {
                  ...i,
                  quantity: Math.min(combined, maxStock),
                };
              })
          : prev.items.map((i) => {
              if (i.variant.id !== oldVariantId) return i;
              if (i.quantity > maxStock) clamped = true;
              return {
                ...i,
                variant: newVariant,
                quantity: Math.min(i.quantity, maxStock),
              };
            });

        return { ...prev, items: nextItems };
      });

      return { clamped, merged };
    },
    []
  );

  const updateQuantity = useCallback((variantId: string, delta: number) => {
    writeCartSnapshot((prev) => ({
      ...prev,
      items: prev.items
        .map((item) => {
          if (item.variant.id !== variantId) return item;
          const maxStock = Math.max(0, item.variant.stock);
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (delta > 0 && maxStock <= 0) return item;
          return {
            ...item,
            quantity: maxStock > 0 ? Math.min(nextQty, maxStock) : nextQty,
          };
        })
        .filter((item): item is CartItem => item !== null),
    }));
  }, []);

  const removeItem = useCallback((variantId: string) => {
    writeCartSnapshot((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.variant.id !== variantId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    writeCartSnapshot(() => EMPTY_CART);
  }, []);

  const restoreSnapshot = useCallback(
    (nextItems: CartItem[], nextOrderNote?: string) => {
      writeCartSnapshot((prev) => ({
        items: nextItems,
        orderNote:
          typeof nextOrderNote === "string" ? nextOrderNote : prev.orderNote,
      }));
    },
    []
  );

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalCents = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.product.price_cents * item.quantity,
        0
      ),
    [items]
  );

  // Automatic bundle discount whenever all pieces of a curated Stand/Look are in the bag.
  // Each product unit is only discounted once across overlapping stands.
  const { bundleDiscountCents, appliedBundleLabels } = useMemo(() => {
    if (items.length === 0 || heroLooks.length === 0) {
      return { bundleDiscountCents: 0, appliedBundleLabels: [] };
    }

    const cartProductIds = new Set(items.map((i) => i.product.id));
    const discountedProductIds = new Set<string>();
    let discountTotal = 0;
    const labels: string[] = [];

    for (const look of heroLooks) {
      if (look.bundle_discount_percent <= 0 || look.pins.length === 0) continue;
      const productIds = look.pins.map((p) => p.product_id);
      const hasAll = productIds.every((id) => cartProductIds.has(id));
      if (!hasAll) continue;

      const eligibleIds = productIds.filter(
        (id) => !discountedProductIds.has(id)
      );
      if (eligibleIds.length === 0) continue;

      const base = eligibleIds.reduce((sum, id) => {
        discountedProductIds.add(id);
        const match = items.find((i) => i.product.id === id);
        return sum + (match ? match.product.price_cents : 0);
      }, 0);

      discountTotal += Math.round(base * (look.bundle_discount_percent / 100));
      labels.push(`${look.title} (-${look.bundle_discount_percent}%)`);
    }

    return {
      bundleDiscountCents: discountTotal,
      appliedBundleLabels: labels,
    };
  }, [items, heroLooks]);

  const shipping = useMemo(() => evaluateCartShipping(items), [items]);
  const productsTotalCents = Math.max(0, subtotalCents - bundleDiscountCents);
  const shippingCents = items.length > 0 ? (shipping.shippingCents ?? 0) : 0;
  const finalTotalCents = productsTotalCents + shippingCents;

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      orderNote,
      setOrderNote,
      totalCount,
      subtotalCents,
      bundleDiscountCents,
      productsTotalCents,
      shipping,
      shippingCents,
      finalTotalCents,
      appliedBundleLabels,
      isDrawerOpen,
      hasOpenedDrawer,
      lastAddedId,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      addBundle,
      changeVariant,
      updateQuantity,
      removeItem,
      clearCart,
      restoreSnapshot,
    }),
    [
      items,
      orderNote,
      setOrderNote,
      totalCount,
      subtotalCents,
      bundleDiscountCents,
      productsTotalCents,
      shipping,
      shippingCents,
      finalTotalCents,
      appliedBundleLabels,
      isDrawerOpen,
      hasOpenedDrawer,
      lastAddedId,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      addBundle,
      changeVariant,
      updateQuantity,
      removeItem,
      clearCart,
      restoreSnapshot,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
