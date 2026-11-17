"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Layers,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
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
  const { items, addItem, addBundle } = useCart();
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
  const [bundleVariants, setBundleVariants] = useState<
    Record<string, ProductVariantRow>
  >({});
  const addTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (addTimerRef.current !== null) {
        window.clearTimeout(addTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isLookDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"]')) {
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
    setActivePinId(pinId);
  };

  const handleQuickAdd = (product: ProductWithDetails) => {
    const chosen = getChosenVariant(product);
    const result = addItem(product, chosen);
    if (!result.added) return;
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
      className="relative -mt-28 overflow-hidden bg-[#111113] pt-32 pb-12 text-[#F5F3EE] md:-mt-16 md:pt-28 sm:pb-16"
    >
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
          <div className="flex flex-col justify-between gap-6 sm:gap-7 lg:col-span-5 lg:pt-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentLook.id}
                initial={{ opacity: 0, x: slideDir * 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: slideDir * -12 }}
                transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
              >
                <h1 className="font-display text-4xl leading-[0.96] font-bold tracking-[-0.04em] text-[#F5F3EE] sm:text-5xl xl:text-6xl">
                  {currentLook.headline}
                </h1>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#C2BDB4] sm:mt-5 sm:text-base">
                  {currentLook.subcopy}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                onClick={onExploreCatalog}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full bg-[#C87A4B] px-6 py-3 text-sm font-semibold text-[#111113] transition-transform duration-200 hover:scale-[1.02]"
              >
                <span>Explorar catálogo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                onClick={() => setIsLookDrawerOpen((prev) => !prev)}
                aria-expanded={isLookDrawerOpen}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-[#F5F3EE] transition-opacity duration-200 hover:opacity-85"
              >
                <Layers className="h-4 w-4 shrink-0 text-[#E3A77D]" aria-hidden="true" />
                <span>
                  {isLookDrawerOpen ? "Ocultar stand" : "Ver conjunto"} (
                  {lookItems.length})
                </span>
              </motion.button>
            </div>

            {/* Stand / Look Switcher with prev/next step controls (single clean horizontal row on lg+) */}
            <div className="flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {looks.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    handleSelectLook((lookIndex - 1 + looks.length) % looks.length)
                  }
                  aria-label="Escena anterior"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#B8B3AA] transition-colors hover:border-white/35 hover:text-[#F5F3EE]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}

              {looks.map((look, idx) => {
                const isActive = idx === lookIndex;
                const shortTitle = look.title
                  .replace(/^Look\s+/i, "")
                  .replace(/^Stand\s+/i, "")
                  .replace(/^Mesa\s+/i, "");
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => handleSelectLook(idx)}
                    aria-pressed={isActive}
                    aria-label={`${look.index_label} · ${look.title}`}
                    className={`min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium tracking-wide transition-colors duration-200 tabular-nums ${
                      isActive
                        ? "border-[#F5F3EE] bg-[#F5F3EE] text-[#111113]"
                        : "border-white/15 bg-transparent text-[#B8B3AA] hover:border-white/35 hover:text-[#F5F3EE]"
                    }`}
                  >
                    {look.index_label} · {shortTitle}
                  </button>
                );
              })}

              {looks.length > 1 ? (
                <button
                  type="button"
                  onClick={() => handleSelectLook((lookIndex + 1) % looks.length)}
                  aria-label="Siguiente escena"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#B8B3AA] transition-colors hover:border-white/35 hover:text-[#F5F3EE]"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Right Interactive Stand / Vitrina Stage */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#18181B]">
              {/* 4:3 Photograph Stage — 100% unobstructed so all 3 pins remain visible & clickable */}
              <div className="relative aspect-[4/3] w-full">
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
                      priority
                      quality={85}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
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
                      className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border text-xs font-bold tabular-nums shadow-[0_8px_22px_rgba(0,0,0,0.5)] before:absolute before:-inset-1.5 before:content-[''] ${
                        isPinActive
                          ? "h-9 w-9 border-[#111113] bg-[#C87A4B] text-[#111113]"
                          : "h-8 w-8 border-white/60 bg-[#F5F3EE] text-[#111113]"
                      }`}
                    >
                      {isPinActive && !prefersReducedMotion ? (
                        <motion.span
                          key={`pulse-${pin.id}-${activePinId}`}
                          aria-hidden="true"
                          initial={{ scale: 1, opacity: 0.65 }}
                          animate={{ scale: 1.9, opacity: 0 }}
                          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                          className="pointer-events-none absolute inset-0 rounded-full border border-[#E3A77D]"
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
                    className="border-t border-white/12 bg-[#161619] p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div>
                        <p className="font-display text-sm font-bold text-[#F5F3EE]">
                          Conjunto · {currentLook.title}
                        </p>
                        <p className="text-xs text-[#B8B3AA]">
                          {bundleDiscountPercent > 0
                            ? `Elige variante de cada pieza o lleva las ${piecesLabel} con ${bundleDiscountPercent}% dto. automático.`
                            : `Elige variante de cada pieza o lleva las ${piecesLabel} juntas.`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsLookDrawerOpen(false)}
                        aria-label="Cerrar panel de conjunto"
                        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#F5F3EE] hover:bg-[#F5F3EE] hover:text-[#111113]"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                      {lookItems.map(({ pin, product }) => {
                        const selected = pin.id === activePin?.id;
                        const chosenVariant = getChosenVariant(product);
                        const inBagCount = getInBagForProduct(product.id);
                        const atLimit =
                          !chosenVariant ||
                          chosenVariant.stock <= 0 ||
                          getInBagForVariant(chosenVariant) >=
                            chosenVariant.stock;
                        const added = justAddedId === product.id;

                        return (
                          <li
                            key={pin.id}
                            className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-3 transition-colors ${
                              selected
                                ? "border-[#C87A4B] bg-[#211E1B]"
                                : "border-white/10 bg-white/5"
                            }`}
                          >
                            {/* Single combined tab stop per item with inspect chevron */}
                            <button
                              type="button"
                              onClick={() => onInspectProduct(product)}
                              className="flex w-full cursor-pointer items-center gap-2.5 text-left"
                            >
                              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E9E6DF]">
                                <Image
                                  src={product.image_url}
                                  alt={product.image_alt}
                                  fill
                                  sizes="48px"
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-xs font-semibold text-[#F5F3EE]">
                                  {pin.number}. {product.name}
                                </p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs tabular-nums">
                                  <span className="font-semibold text-[#E3A77D]">
                                    {formatPEN(product.price_cents)}
                                  </span>
                                  {inBagCount > 0 ? (
                                    <span className="rounded-full bg-white/12 px-2 py-0.5 text-[11px] font-medium text-[#F5F3EE]">
                                      En bolsa · {inBagCount}
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                              <ChevronRight
                                className="h-4 w-4 shrink-0 text-[#B8B3AA]"
                                aria-hidden="true"
                              />
                            </button>

                            <div className="flex items-center gap-2">
                              {product.variants.length > 1 ? (
                                <label
                                  htmlFor={`hero-var-${pin.id}`}
                                  className="flex-1"
                                >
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
                                    className="min-h-11 w-full cursor-pointer rounded-full border border-white/15 bg-[#111113] px-3 text-xs text-[#F5F3EE]"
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
                                <span className="flex-1 truncate text-[11px] text-[#B8B3AA]">
                                  {chosenVariant?.label} ·{" "}
                                  {chosenVariant?.color_name}
                                </span>
                              )}

                              <button
                                type="button"
                                disabled={atLimit}
                                onClick={() => handleQuickAdd(product)}
                                aria-label={
                                  atLimit
                                    ? `${product.name} en máximo de stock`
                                    : `Agregar ${product.name}`
                                }
                                className={`inline-flex h-11 shrink-0 items-center justify-center rounded-full px-3.5 text-xs font-semibold transition-colors ${
                                  atLimit
                                    ? "cursor-not-allowed bg-white/10 text-[#B8B3AA]"
                                    : added
                                      ? "cursor-pointer bg-[#C87A4B] text-[#111113]"
                                      : "cursor-pointer bg-[#F5F3EE] text-[#111113]"
                                }`}
                              >
                                {atLimit ? (
                                  <span>Máx.</span>
                                ) : added ? (
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    {bundleNotice ? (
                      <p
                        role="status"
                        aria-live="polite"
                        className="mt-3 text-xs font-medium text-[#E3A77D]"
                      >
                        {bundleNotice}
                      </p>
                    ) : null}

                    <div className="mt-3.5 flex flex-col items-stretch justify-between gap-3 border-t border-white/10 pt-3.5 sm:flex-row sm:items-center">
                      <div className="flex items-baseline gap-2 text-xs tabular-nums">
                        <span className="text-[#B8B3AA]">
                          {bundleDiscountPercent > 0
                            ? `Conjunto completo (${bundleDiscountPercent}% dto.):`
                            : "Conjunto completo:"}
                        </span>
                        {bundleDiscountPercent > 0 ? (
                          <span className="text-[#B8B3AA] line-through">
                            {formatPEN(rawTotalCents)}
                          </span>
                        ) : null}
                        <span className="font-display text-base font-bold text-[#F5F3EE]">
                          {formatPEN(bundleTotalCents)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={addableLookPieces === 0}
                        onClick={handleBundleAdd}
                        className={`min-h-11 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity ${
                          addableLookPieces === 0
                            ? "cursor-not-allowed bg-white/15 text-[#B8B3AA]"
                            : "cursor-pointer bg-[#C87A4B] text-[#111113] hover:opacity-90"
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
                    className="flex flex-col items-stretch gap-3 border-t border-white/10 bg-[#17171A] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <button
                      type="button"
                      onClick={() => onInspectProduct(activeProduct)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E9E6DF] sm:h-14 sm:w-14">
                        <Image
                          src={activeProduct.image_url}
                          alt={activeProduct.image_alt}
                          fill
                          loading="eager"
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold text-[#F5F3EE]">
                            {activePin?.number}. {activeProduct.name}
                          </p>
                          {activeInBag > 0 ? (
                            <span className="shrink-0 whitespace-nowrap rounded-full bg-white/12 px-2 py-0.5 text-[11px] font-medium text-[#F5F3EE] tabular-nums">
                              En bolsa · {activeInBag}
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-[#B8B3AA]">
                          {activePin?.spot_label} ·{" "}
                          <strong className="font-medium text-[#F5F3EE]">
                            {activeVariant?.label ?? "Única"}
                          </strong>{" "}
                          ·{" "}
                          <span className="font-semibold text-[#E3A77D] tabular-nums">
                            {formatPEN(activeProduct.price_cents)}
                          </span>
                        </p>
                      </div>
                      <ChevronRight
                        className="hidden h-4 w-4 shrink-0 text-[#B8B3AA] sm:block"
                        aria-hidden="true"
                      />
                    </button>

                    <div className="flex shrink-0 items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsLookDrawerOpen(true)}
                        className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#F5F3EE] transition-colors hover:bg-white/12 sm:flex-none sm:px-3.5"
                      >
                        <Sparkles
                          className="h-3.5 w-3.5 text-[#E3A77D]"
                          aria-hidden="true"
                        />
                        <span>Ver {piecesLabel}</span>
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
                        className={`inline-flex h-11 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors sm:flex-none ${
                          activeAtLimit
                            ? "cursor-not-allowed bg-white/15 text-[#B8B3AA]"
                            : justAddedId === activeProduct.id
                              ? "cursor-pointer bg-[#C87A4B] text-[#111113]"
                              : "cursor-pointer bg-[#F5F3EE] text-[#111113]"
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
