"use client";

import {
  ArrowRight,
  Check,
  ChevronRight,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN, formatVariantDisplayLabel } from "@/lib/format";
import type {
  HeroLook,
  ProductVariantRow,
  ProductWithDetails,
} from "@/types/database";

interface HeroStageProps {
  looks: HeroLook[];
  products: ProductWithDetails[];
  activeStandId?: string;
  onChangeStand?: (standId: string) => void;
  onExploreCatalog: () => void;
  onInspectProduct: (product: ProductWithDetails) => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function HeroStage({
  looks,
  products,
  activeStandId,
  onChangeStand,
  onExploreCatalog,
  onInspectProduct,
}: HeroStageProps) {
  const { items, addItem, addBundle, openDrawer } = useCart();
  const { canHoverFine, prefersReducedMotion } = usePointerCapabilities();

  const resolvedLookIndex = Math.max(
    0,
    looks.findIndex((l) => l.id === activeStandId)
  );
  const [uncontrolledIdx, setUncontrolledIdx] = useState(0);
  const lookIndex = activeStandId !== undefined ? resolvedLookIndex : uncontrolledIdx;

  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [activePinId, setActivePinId] = useState<string>(
    looks[lookIndex]?.pins[0]?.id ?? ""
  );
  const [isLookDrawerOpen, setIsLookDrawerOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [bundleNotice, setBundleNotice] = useState<string | null>(null);
  const [heroNotice, setHeroNotice] = useState("");
  const [bundleVariants, setBundleVariants] = useState<
    Record<string, ProductVariantRow>
  >({});
  const addTimerRef = useRef<number | null>(null);
  const panelHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const shouldRestoreTriggerFocusRef = useRef(false);

  const closeLookPanel = () => {
    shouldRestoreTriggerFocusRef.current = true;
    setIsLookDrawerOpen(false);
  };

  useEffect(() => {
    return () => {
      if (addTimerRef.current !== null) {
        window.clearTimeout(addTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isLookDrawerOpen) return;
    panelHeadingRef.current?.focus({ preventScroll: true });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"]')) {
        shouldRestoreTriggerFocusRef.current = true;
        setIsLookDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLookDrawerOpen]);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const currentLook = looks[lookIndex] ?? looks[0];

  const activePin = currentLook
    ? currentLook.pins.find((p) => p.id === activePinId) ?? currentLook.pins[0]
    : undefined;
  const activeProduct = activePin
    ? productMap.get(activePin.product_id)
    : undefined;

  const lookItems = useMemo(() => {
    if (!currentLook) return [];
    return currentLook.pins
      .map((pin) => ({
        pin,
        product: productMap.get(pin.product_id),
      }))
      .filter(
        (
          entry
        ): entry is { pin: typeof entry.pin; product: ProductWithDetails } =>
          Boolean(entry.product)
      );
  }, [currentLook, productMap]);

  const lookProducts = useMemo(
    () => lookItems.map((item) => item.product),
    [lookItems]
  );

  const rawTotalCents = useMemo(
    () => lookProducts.reduce((sum, p) => sum + p.price_cents, 0),
    [lookProducts]
  );

  const bundleDiscountPercent = currentLook?.bundle_discount_percent ?? 0;

  const bundleTotalCents = useMemo(
    () => Math.round(rawTotalCents * (1 - bundleDiscountPercent / 100)),
    [rawTotalCents, bundleDiscountPercent]
  );

  const selectPinWithNotice = (pinId: string) => {
    setActivePinId(pinId);
    const pin = currentLook?.pins.find((p) => p.id === pinId);
    const pinProd = pin ? productMap.get(pin.product_id) : undefined;
    if (pin) {
      setHeroNotice(
        `${pin.number}. ${pinProd?.name ?? pin.spot_label} seleccionada.`
      );
    }
  };

  useHotkeys([
    {
      key: "1",
      enabled: Boolean(currentLook),
      handler: () => {
        const pin = currentLook?.pins[0];
        if (pin && !document.querySelector('[role="dialog"]')) {
          selectPinWithNotice(pin.id);
        }
      },
    },
    {
      key: "2",
      enabled: Boolean(currentLook),
      handler: () => {
        const pin = currentLook?.pins[1];
        if (pin && !document.querySelector('[role="dialog"]')) {
          selectPinWithNotice(pin.id);
        }
      },
    },
    {
      key: "3",
      enabled: Boolean(currentLook),
      handler: () => {
        const pin = currentLook?.pins[2];
        if (pin && !document.querySelector('[role="dialog"]')) {
          selectPinWithNotice(pin.id);
        }
      },
    },
  ]);

  if (!currentLook) return null;

  const getChosenVariant = (product: ProductWithDetails) =>
    bundleVariants[product.id] ?? resolveDefaultVariant(product);

  const getInBagForVariant = (variant?: ProductVariantRow) =>
    variant
      ? items.find((i) => i.variant.id === variant.id)?.quantity ?? 0
      : 0;

  const getInBagForProduct = (productId: string) =>
    items
      .filter((i) => i.product.id === productId)
      .reduce((sum, i) => sum + i.quantity, 0);

  const activeVariant = activeProduct
    ? getChosenVariant(activeProduct)
    : undefined;
  const activeInBag = activeProduct ? getInBagForProduct(activeProduct.id) : 0;
  const activeAtLimit =
    !activeVariant ||
    activeVariant.stock <= 0 ||
    getInBagForVariant(activeVariant) >= activeVariant.stock;

  const addableLookPieces = lookProducts.filter((product) => {
    const v = getChosenVariant(product);
    return v && v.stock > 0 && getInBagForVariant(v) < v.stock;
  }).length;

  const piecesLabel =
    lookItems.length === 1 ? "1 pieza" : `${lookItems.length} piezas`;

  const handleSelectLook = (idx: number) => {
    setSlideDir(idx >= lookIndex ? 1 : -1);
    setUncontrolledIdx(idx);
    setBundleNotice(null);
    const nextLook = looks[idx];
    if (nextLook) {
      onChangeStand?.(nextLook.id);
      if (nextLook.pins[0]) {
        setActivePinId(nextLook.pins[0].id);
      }
    }
  };

  const handlePinClick = (pinId: string) => {
    selectPinWithNotice(pinId);
  };

  const handleQuickAdd = (product: ProductWithDetails) => {
    const chosen = getChosenVariant(product);
    const result = addItem(product, chosen);
    if (!result.added) {
      setHeroNotice(
        `Stock máximo alcanzado para ${product.name} (${chosen?.label ?? "Única"}).`
      );
      return;
    }
    setHeroNotice(
      `${product.name} (${chosen?.label ?? "Única"}) agregado a tu bolsa.`
    );
    setJustAddedId(product.id);
    if (addTimerRef.current !== null) {
      window.clearTimeout(addTimerRef.current);
    }
    addTimerRef.current = window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1300);
  };

  const handleBundleAdd = () => {
    const { addedCount, skippedCount } = addBundle(lookProducts, bundleVariants);
    if (addedCount === 0) {
      setBundleNotice("Todas las piezas de este conjunto ya están en su stock máximo.");
    } else if (skippedCount > 0) {
      setBundleNotice(
        `Se agregaron ${addedCount} piezas (${skippedCount} ya estaban en límite de stock).`
      );
    } else {
      setBundleNotice(null);
    }
  };

  return (
    <section
      id="vitrina"
      data-surface="obsidian"
      className="relative overflow-hidden bg-[var(--surface-obsidian)] pt-22 pb-10 text-[var(--text-on-dark)] sm:pb-12 md:pt-24 lg:pb-10"
    >
      {/* Screen-reader live region for pin selection & quick-add feedback */}
      <div role="status" aria-live="polite" className="sr-only">
        {heroNotice}
      </div>

      {/* Subtle static studio radial warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 66% 38%, rgba(200, 122, 75, 0.16) 0%, rgba(17, 17, 19, 0) 54%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column (leads first on mobile & desktop so H1 + CTA are immediately visible) */}
          <div className="flex flex-col justify-between gap-5 sm:gap-6 lg:col-span-5 lg:pt-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentLook.id}
                initial={{ opacity: 0, x: slideDir * 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: slideDir * -12 }}
                transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
              >
                <h1 className="font-display text-4xl leading-[0.96] font-bold tracking-[-0.04em] text-[var(--text-on-dark)] sm:text-5xl xl:text-6xl">
                  {currentLook.headline}
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary-on-dark)] sm:mt-5 sm:text-base">
                  {currentLook.subcopy}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                aria-expanded={isLookDrawerOpen}
                onClick={() => setIsLookDrawerOpen(true)}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full bg-[var(--color-cta-primary)] px-6 py-3 text-sm font-semibold text-[var(--color-cta-primary-ink)] transition-transform duration-200 hover:scale-[1.02] hover:bg-[var(--color-cta-primary-hover)]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {bundleDiscountPercent > 0
                    ? `Ver conjunto (−${bundleDiscountPercent}%)`
                    : `Ver ${piecesLabel}`}
                </span>
              </motion.button>

              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-[var(--text-on-dark)] transition-colors hover:border-white/40 hover:bg-white/10"
              >
                <span>Explorar catálogo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Look switcher: accessible tablist with full look labels */}
            <div className="relative sm:static">
              <div
                role="tablist"
                aria-label="Elegir look del estudio"
                className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 pt-1 pr-8 sm:pr-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {looks.map((look, idx) => {
                  const isActive = idx === lookIndex;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectLook(idx)}
                      aria-label={`${look.index_label} · ${look.title}`}
                      className={`min-h-11 shrink-0 cursor-pointer touch-manipulation whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium tracking-wide transition-colors duration-200 tabular-nums ${
                        isActive
                          ? "border-[var(--text-on-dark)] bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                          : "border-white/15 bg-transparent text-[var(--text-muted-on-dark)] hover:border-white/35 hover:text-[var(--text-on-dark)]"
                      }`}
                    >
                      {look.index_label} · {look.title}
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--surface-obsidian)] via-[var(--surface-obsidian)]/85 to-transparent sm:hidden"
              />
            </div>
          </div>

          {/* Right Interactive Stand / Vitrina Stage */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[var(--surface-obsidian-elevated)]">
              {/* 4:3 Photograph Stage constrained on compact laptops so Hero + Dock fit at 100% */}
              <div className="relative aspect-[4/3] w-full lg:max-h-[min(58dvh,500px)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentLook.id}
                    initial={{ opacity: 0, x: slideDir * 24, scale: 1.01 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: slideDir * -18, scale: 0.99 }}
                    transition={{ duration: 0.42, ease: EASE_OUT_EXPO }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={currentLook.image_url}
                      alt={currentLook.image_alt}
                      fill
                      preload
                      decoding="async"
                      quality={85}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(17,17,19,0.04) 68%, rgba(17,17,19,0.52) 100%)",
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Numbered Hotspot Pins */}
                {currentLook.pins.map((pin, pinIdx) => {
                  const isPinActive = pin.id === activePin?.id;
                  const pinProduct = productMap.get(pin.product_id);
                  return (
                    <motion.button
                      key={pin.id}
                      type="button"
                      onClick={() => handlePinClick(pin.id)}
                      aria-label={`Ver ${pinProduct?.name ?? pin.spot_label}`}
                      aria-pressed={isPinActive}
                      style={{
                        left: `${pin.x_percent}%`,
                        top: `${pin.y_percent}%`,
                      }}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.65 }
                      }
                      animate={{
                        opacity: 1,
                        scale: isPinActive ? 1.15 : 1,
                      }}
                      whileHover={canHoverFine ? { scale: 1.2 } : undefined}
                      whileTap={{ scale: 0.92 }}
                      transition={{
                        duration: 0.28,
                        delay: pinIdx * 0.05,
                        ease: EASE_OUT_EXPO,
                      }}
                      className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer touch-manipulation rounded-full border text-xs font-bold tabular-nums shadow-[0_8px_22px_rgba(0,0,0,0.5)] before:absolute before:top-1/2 before:left-1/2 before:h-12 before:w-12 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:content-[''] ${
                        isPinActive
                          ? "h-8 w-8 border-[var(--surface-obsidian)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                          : "h-7 w-7 border-white/75 bg-[var(--text-on-dark)] text-[var(--surface-obsidian)] ring-1 ring-black/25 sm:h-8 sm:w-8"
                      }`}
                    >
                      {isPinActive && !prefersReducedMotion ? (
                        <motion.span
                          key={`pulse-${pin.id}-${activePin?.id ?? ""}`}
                          aria-hidden="true"
                          initial={{ scale: 1, opacity: 0.65 }}
                          animate={{ scale: 1.9, opacity: 0 }}
                          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                          className="pointer-events-none absolute inset-0 rounded-full border border-[var(--text-accent-on-dark)]"
                        />
                      ) : null}
                      <span className="relative z-10">{pin.number}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Docked Conjunto / Stand Panel OR Active Pin Preview Bar directly below the photo */}
              <AnimatePresence mode="wait">
                {isLookDrawerOpen ? (
                  <motion.aside
                    key="look-panel-dock"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                    aria-label={`Piezas en ${currentLook.title}`}
                    className="border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian-soft)] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div>
                        <h2
                          ref={panelHeadingRef}
                          tabIndex={-1}
                          className="font-display text-sm font-bold text-[var(--text-on-dark)] focus:outline-none"
                        >
                          Conjunto · {currentLook.title}
                        </h2>
                        <p className="text-xs text-[var(--text-muted-on-dark)]">
                          {bundleDiscountPercent > 0
                            ? `Elige variante de cada pieza o lleva las ${piecesLabel} con ${bundleDiscountPercent}% dto. automático.`
                            : `Elige variante de cada pieza o lleva las ${piecesLabel} juntas.`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={closeLookPanel}
                        aria-label="Cerrar panel de conjunto"
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[var(--text-on-dark)] hover:bg-[var(--text-on-dark)] hover:text-[var(--surface-obsidian)]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {lookItems.map(({ pin, product }) => {
                        const selected = pin.id === activePin?.id;
                        const chosenVariant = getChosenVariant(product);

                        return (
                          <li
                            key={pin.id}
                            className={`flex flex-col gap-2.5 rounded-2xl border p-3 transition-colors ${
                              selected
                                ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)]/12"
                                : "border-white/10 bg-white/5"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onInspectProduct(product)}
                              className="flex w-full cursor-pointer items-center gap-2.5 text-left"
                            >
                              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-card)]">
                                <Image
                                  src={product.image_url}
                                  alt={product.image_alt}
                                  fill
                                  loading="lazy"
                                  decoding="async"
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-[var(--text-on-dark)]">
                                  {pin.number}. {product.name}
                                </p>
                                <p className="mt-0.5 text-xs font-semibold text-[var(--text-accent-on-dark)] tabular-nums">
                                  {formatPEN(product.price_cents)}
                                </p>
                              </div>
                            </button>

                            {product.variants.length > 1 ? (
                              <label htmlFor={`hero-var-${pin.id}`}>
                                <span className="sr-only">
                                  Variante para {product.name}
                                </span>
                                <select
                                  id={`hero-var-${pin.id}`}
                                  name={`hero_variant_${product.id}`}
                                  value={chosenVariant?.id ?? ""}
                                  onChange={(e) => {
                                    const nextVar = product.variants.find(
                                      (v) => v.id === e.target.value
                                    );
                                    if (nextVar) {
                                      setBundleVariants((prev) => ({
                                        ...prev,
                                        [product.id]: nextVar,
                                      }));
                                    }
                                  }}
                                  className="min-h-11 w-full cursor-pointer rounded-xl border border-white/15 bg-[var(--surface-obsidian)] px-3 text-xs text-[var(--text-on-dark)]"
                                >
                                  {product.variants.map((v) => (
                                    <option
                                      key={v.id}
                                      value={v.id}
                                      disabled={v.stock <= 0}
                                    >
                                      {v.label} · {v.color_name}
                                      {v.stock <= 0 ? " (Agotado)" : ""}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            ) : (
                              <span className="truncate text-xs text-[var(--text-muted-on-dark)]">
                                {chosenVariant?.label} · {chosenVariant?.color_name}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    {bundleNotice ? (
                      <p
                        role="status"
                        aria-live="polite"
                        className="mt-3 text-xs font-medium text-[var(--text-accent-on-dark)]"
                      >
                        {bundleNotice}
                      </p>
                    ) : null}

                    <div className="mt-3.5 flex flex-col items-stretch justify-between gap-3 border-t border-white/10 pt-3.5 sm:flex-row sm:items-center">
                      <div className="flex items-baseline gap-2 text-xs tabular-nums">
                        <span className="text-[var(--text-muted-on-dark)]">
                          {bundleDiscountPercent > 0
                            ? `Conjunto completo (${bundleDiscountPercent}% dto.):`
                            : "Conjunto completo:"}
                        </span>
                        {bundleDiscountPercent > 0 ? (
                          <span className="text-[var(--text-muted-on-dark)] line-through">
                            {formatPEN(rawTotalCents)}
                          </span>
                        ) : null}
                        <span className="font-display text-base font-bold text-[var(--text-on-dark)]">
                          {formatPEN(bundleTotalCents)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={addableLookPieces === 0}
                        onClick={handleBundleAdd}
                        className={`min-h-11 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity ${
                          addableLookPieces === 0
                            ? "cursor-not-allowed bg-white/15 text-[var(--text-muted-on-dark)]"
                            : "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] hover:opacity-90"
                        }`}
                      >
                        {addableLookPieces === 0
                          ? "Conjunto en stock máximo"
                          : "Agregar conjunto completo"}
                      </button>
                    </div>
                  </motion.aside>
                ) : activeProduct ? (
                  <motion.div
                    key={`pin-dock-${activeProduct.id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="flex flex-col items-stretch gap-3 border-t border-white/10 bg-[var(--surface-obsidian-soft)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onInspectProduct(activeProduct)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-card)] sm:h-14 sm:w-14">
                          <Image
                            src={activeProduct.image_url}
                            alt={activeProduct.image_alt}
                            fill
                            loading="lazy"
                            decoding="async"
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[var(--text-on-dark)]">
                            {activePin?.number}. {activeProduct.name}
                          </p>
                          <p className="truncate text-xs text-[var(--text-muted-on-dark)]">
                            {activePin?.spot_label} ·{" "}
                            {activeProduct.variants.length <= 1 ? (
                              <>
                                <strong className="font-medium text-[var(--text-on-dark)]">
                                  {activeVariant?.label ?? "Única"}
                                </strong>{" "}
                                ·{" "}
                              </>
                            ) : null}
                            <span className="font-semibold text-[var(--text-accent-on-dark)] tabular-nums">
                              {formatPEN(activeProduct.price_cents)}
                            </span>
                          </p>
                        </div>
                        <ChevronRight
                          className="hidden h-4 w-4 shrink-0 text-[var(--text-muted-on-dark)] sm:block"
                          aria-hidden="true"
                        />
                      </button>

                      {activeInBag > 0 ? (
                        <button
                          type="button"
                          onClick={openDrawer}
                          className="shrink-0 cursor-pointer whitespace-nowrap rounded-full bg-white/12 px-2.5 py-1 text-xs font-medium text-[var(--text-on-dark)] transition-colors hover:bg-white/20 tabular-nums"
                        >
                          En bolsa · {activeInBag}
                        </button>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 sm:shrink-0 sm:flex-nowrap">
                      {activeProduct.variants.length > 1 ? (
                        <label htmlFor="hero-dock-variant" className="shrink-0">
                          <span className="sr-only">
                            Elegir talla o variante para {activeProduct.name}
                          </span>
                          <select
                            id="hero-dock-variant"
                            name={`hero_dock_variant_${activeProduct.id}`}
                            value={activeVariant?.id ?? ""}
                            onChange={(e) => {
                              const nextVar = activeProduct.variants.find(
                                (v) => v.id === e.target.value
                              );
                              if (nextVar) {
                                setBundleVariants((prev) => ({
                                  ...prev,
                                  [activeProduct.id]: nextVar,
                                }));
                              }
                            }}
                            className="min-h-11 cursor-pointer rounded-xl border border-white/18 bg-[var(--surface-obsidian)] px-2.5 text-xs font-medium text-[var(--text-on-dark)]"
                          >
                            {activeProduct.variants.map((v) => (
                              <option
                                key={v.id}
                                value={v.id}
                                disabled={v.stock <= 0}
                              >
                                {formatVariantDisplayLabel(
                                  v,
                                  activeProduct.variants
                                )}
                                {v.stock <= 0 ? " (Agotado)" : ""}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : null}

                      <button
                        type="button"
                        ref={(el) => {
                          if (el && shouldRestoreTriggerFocusRef.current) {
                            shouldRestoreTriggerFocusRef.current = false;
                            el.focus({ preventScroll: true });
                          }
                        }}
                        aria-expanded={isLookDrawerOpen}
                        onClick={() => setIsLookDrawerOpen(true)}
                        className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-medium text-[var(--text-on-dark)] transition-colors hover:bg-white/12 sm:flex-none lg:min-h-11"
                      >
                        <Sparkles
                          className="h-3.5 w-3.5 text-[var(--text-accent-on-dark)]"
                          aria-hidden="true"
                        />
                        <span>
                          {bundleDiscountPercent > 0
                            ? `Conjunto (−${bundleDiscountPercent}%)`
                            : `Ver ${piecesLabel}`}
                        </span>
                      </button>

                      <motion.button
                        type="button"
                        disabled={activeAtLimit}
                        onClick={() => handleQuickAdd(activeProduct)}
                        aria-label={
                          activeAtLimit
                            ? `${activeProduct.name} en máximo de stock`
                            : `Agregar ${activeProduct.name} (${activeVariant?.label}) a la bolsa`
                        }
                        whileTap={activeAtLimit ? undefined : { scale: 0.93 }}
                        className={`inline-flex h-12 flex-1 shrink-0 touch-manipulation items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors sm:flex-none lg:h-11 ${
                          activeAtLimit
                            ? "cursor-not-allowed bg-white/15 text-[var(--text-muted-on-dark)]"
                            : justAddedId === activeProduct.id
                              ? "cursor-pointer bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                              : "cursor-pointer bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                        }`}
                      >
                        {activeAtLimit ? (
                          <span>Máx.</span>
                        ) : justAddedId === activeProduct.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Listo</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Agregar</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
