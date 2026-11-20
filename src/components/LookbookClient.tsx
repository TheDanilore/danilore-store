"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Pause,
  Play,
  Plus,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";
import { formatPEN } from "@/lib/format";
import type {
  HeroLook,
  HeroLookPin,
  ProductVariantRow,
  ProductWithDetails,
  StorefrontBootstrap,
} from "@/types/database";

interface LookbookClientProps {
  initialData: StorefrontBootstrap;
  initialLookId?: string;
}

export function LookbookClient({
  initialData,
  initialLookId,
}: LookbookClientProps) {
  const { heroLooks, products } = initialData;
  const { prefersReducedMotion } = usePointerCapabilities();
  const { items, isDrawerOpen, addItem, addBundle, openDrawer } = useCart();

  const initialMatch = useMemo(() => {
    if (!initialLookId) return { index: 0, shouldFocus: false };
    const idx = heroLooks.findIndex((look) => look.id === initialLookId);
    return idx >= 0
      ? { index: idx, shouldFocus: true }
      : { index: 0, shouldFocus: false };
  }, [heroLooks, initialLookId]);

  const [lookIndex, setLookIndex] = useState(initialMatch.index);
  const [isFocused, setIsFocused] = useState(initialMatch.shouldFocus);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [selectedPinIndex, setSelectedPinIndex] = useState<number>(-1);
  const [hoveredPinIndex, setHoveredPinIndex] = useState<number>(-1);
  const [isHoveredOnCarousel, setIsHoveredOnCarousel] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 1280, height: 820 });
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const activePinIndex =
    hoveredPinIndex >= 0 ? hoveredPinIndex : selectedPinIndex;

  useEffect(() => {
    const syncViewport = () =>
      setViewportSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  // Synchronize URL query parameter with current look state
  useEffect(() => {
    if (typeof window === "undefined") return;
    const currentLook = heroLooks[lookIndex];
    if (!currentLook) return;
    const url = new URL(window.location.href);
    if (isFocused) {
      url.searchParams.set("look", currentLook.id);
    } else {
      url.searchParams.delete("look");
    }
    window.history.replaceState({}, "", url.toString());
  }, [lookIndex, isFocused, heroLooks]);

  // Smooth scroll matching drawer card into view when pin changes
  useEffect(() => {
    if (activePinIndex >= 0 && itemRefs.current[activePinIndex]) {
      itemRefs.current[activePinIndex]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [activePinIndex]);

  // Autoplay pause when hovered, focused, or dialog open
  useEffect(() => {
    if (
      !isAutoPlaying ||
      isFocused ||
      isHoveredOnCarousel ||
      isDrawerOpen ||
      prefersReducedMotion ||
      heroLooks.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setLookIndex((prev) => (prev + 1) % heroLooks.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [
    isAutoPlaying,
    isFocused,
    isHoveredOnCarousel,
    isDrawerOpen,
    prefersReducedMotion,
    heroLooks.length,
  ]);

  const goToLook = useCallback(
    (nextIndex: number) => {
      if (heroLooks.length === 0) return;
      setLookIndex((nextIndex + heroLooks.length) % heroLooks.length);
      setSelectedPinIndex(-1);
      setHoveredPinIndex(-1);
      setStatusNotice(null);
    },
    [heroLooks.length]
  );

  const unfocusLook = useCallback(() => {
    setIsFocused(false);
    setSelectedPinIndex(-1);
    setHoveredPinIndex(-1);
    setStatusNotice(null);
  }, []);

  // Silent global hotkeys guarded against active dialogs & form inputs
  useHotkeys([
    {
      key: "Escape",
      enabled: isFocused && !isDrawerOpen,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        unfocusLook();
      },
    },
    {
      key: "ArrowRight",
      enabled: !isDrawerOpen,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        goToLook(lookIndex + 1);
      },
    },
    {
      key: "ArrowLeft",
      enabled: !isDrawerOpen,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        goToLook(lookIndex - 1);
      },
    },
    {
      key: "Enter",
      enabled: !isFocused && !isDrawerOpen,
      preventDefault: false,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        if (
          document.activeElement instanceof HTMLElement &&
          document.activeElement !== document.body
        ) {
          return;
        }
        setIsFocused(true);
      },
    },
  ]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      if (deltaX < 0) {
        goToLook(lookIndex + 1);
      } else {
        goToLook(lookIndex - 1);
      }
    }
  };

  const activeLook: HeroLook | undefined = heroLooks[lookIndex] ?? heroLooks[0];

  const productById = useMemo(() => {
    const map = new Map<string, ProductWithDetails>();
    for (const product of products) {
      map.set(product.id, product);
    }
    return map;
  }, [products]);

  const lookPieces = useMemo(() => {
    if (!activeLook) return [];
    return activeLook.pins
      .map((pin) => ({
        pin,
        product: productById.get(pin.product_id),
      }))
      .filter(
        (entry): entry is { pin: HeroLookPin; product: ProductWithDetails } =>
          Boolean(entry.product)
      );
  }, [activeLook, productById]);

  const getChosenVariant = (
    product: ProductWithDetails
  ): ProductVariantRow | undefined => {
    const chosenId = selectedVariants[product.id];
    if (chosenId) {
      const match = product.variants.find((variant) => variant.id === chosenId);
      if (match) return match;
    }
    return resolveDefaultVariant(product);
  };

  const getBagQtyForVariant = (
    productId: string,
    variantId?: string
  ): number => {
    const line = items.find(
      (item) =>
        item.product.id === productId &&
        (item.variant?.id ?? "default") === (variantId ?? "default")
    );
    return line?.quantity ?? 0;
  };

  const bundleTotals = useMemo(() => {
    const rawTotal = lookPieces.reduce(
      (sum, entry) => sum + entry.product.price_cents,
      0
    );
    const discountRate = activeLook
      ? activeLook.bundle_discount_percent / 100
      : 0.1;
    const discountedTotal = Math.round(rawTotal * (1 - discountRate));
    return { rawTotal, discountedTotal };
  }, [activeLook, lookPieces]);

  const handleQuickAddPiece = (product: ProductWithDetails) => {
    const variant = getChosenVariant(product);
    const result = addItem(product, variant, false);
    if (result.added) {
      setJustAddedId(product.id);
      setStatusNotice(
        `${product.name}${variant ? ` (${variant.label})` : ""} añadido a tu bolsa.`
      );
      window.setTimeout(() => {
        setJustAddedId((curr) => (curr === product.id ? null : curr));
      }, 1300);
    } else if (result.atLimit) {
      setStatusNotice(
        `Ya tienes el máximo disponible en stock para ${product.name}.`
      );
    }
  };

  const handleAddFullBundle = () => {
    if (lookPieces.length === 0) return;
    const bundleProducts = lookPieces.map((entry) => entry.product);
    const chosenMap: Record<string, ProductVariantRow> = {};
    for (const { product } of lookPieces) {
      const chosen = getChosenVariant(product);
      if (chosen) {
        chosenMap[product.id] = chosen;
      }
    }
    const result = addBundle(bundleProducts, chosenMap);
    if (result.addedCount === 0) {
      setStatusNotice(
        "Todas las piezas disponibles de este look ya están en tu bolsa."
      );
      return;
    }
    if (result.skippedCount > 0) {
      setStatusNotice(
        `Se añadieron ${result.addedCount} piezas. ${result.skippedCount} alcanzó el límite de stock.`
      );
    } else {
      setStatusNotice(
        `Look completo añadido con ${activeLook?.bundle_discount_percent ?? 10}% de descuento.`
      );
    }
    openDrawer();
  };

  if (!activeLook) return null;

  const isCompactViewport = viewportSize.width < 768;
  const slideHeight = isCompactViewport
    ? Math.min(Math.round(viewportSize.height * 0.48), 430)
    : Math.min(Math.round(viewportSize.height * 0.76), 700);
  const slideWidth = isCompactViewport
    ? Math.min(Math.round(viewportSize.width * 0.64), 290)
    : Math.min(Math.round(viewportSize.width * 0.3), 340);
  const stepPx = isCompactViewport ? slideWidth * 1.04 : slideWidth * 1.08;
  const totalLooks = heroLooks.length;
  const half = Math.floor(totalLooks / 2);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />

      {/* Top-Left Runway Title */}
      <div
        className={`fixed top-20 left-4 z-20 max-w-md transition-opacity duration-500 sm:top-24 sm:left-9 ${
          isFocused ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <h1 className="font-display text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-5xl">
          Prueba el look.
        </h1>
        <p className="mt-2 max-w-[340px] text-xs leading-relaxed text-[var(--text-secondary)]">
          {totalLooks} looks estilizados de pies a cabeza. Toca un look o
          marcador para ver cada pieza.
        </p>
      </div>

      {/* Focused Look Editorial Title + Back Link */}
      <div
        className={`fixed top-20 left-4 z-20 max-w-sm transition-opacity duration-500 sm:top-24 sm:left-9 ${
          isFocused
            ? "pointer-events-auto opacity-100 delay-150"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs tracking-[0.14em] text-[var(--text-secondary)] uppercase">
            Look {activeLook.index_label}
          </span>
          <button
            type="button"
            onClick={unfocusLook}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1 border-b border-[var(--text-primary)] font-mono text-xs tracking-[0.06em] text-[var(--text-primary)] uppercase transition-opacity hover:opacity-70 md:hidden"
          >
            ← Volver
          </button>
        </div>
        <h2 className="mt-1 font-display text-3xl leading-[0.95] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
          {activeLook.title}
        </h2>
        {activeLook.headline && (
          <p className="mt-2.5 hidden text-xs font-semibold text-[var(--text-primary)] md:block">
            {activeLook.headline}
          </p>
        )}
        {activeLook.subcopy && (
          <p className="mt-1 hidden max-w-xs text-xs leading-relaxed text-[var(--text-secondary)] md:block">
            {activeLook.subcopy}
          </p>
        )}
        <button
          type="button"
          onClick={unfocusLook}
          className="mt-4 hidden cursor-pointer items-center gap-1.5 border-b border-[var(--text-primary)] pb-0.5 font-mono text-xs tracking-[0.06em] text-[var(--text-primary)] uppercase transition-opacity hover:opacity-70 md:inline-flex"
        >
          ← Volver al lookbook
        </button>
      </div>

      {/* 3D Perspective Horizontal Carousel Stage */}
      <main
        aria-label="Pasarela interactiva de looks"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onMouseEnter={() => setIsHoveredOnCarousel(true)}
        onMouseLeave={() => setIsHoveredOnCarousel(false)}
        className="fixed inset-0 [perspective:1200px]"
      >
        <div
          className={`absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${
            isFocused
              ? "-translate-y-[15dvh] md:-translate-x-[16vw] md:translate-y-0 lg:-translate-x-[14vw]"
              : "translate-x-0 translate-y-0"
          }`}
        >
          {heroLooks.map((look, idx) => {
            let d = idx - lookIndex;
            if (d > half) d -= totalLooks;
            if (d < -half) d += totalLooks;
            const ad = Math.abs(d);
            const isCenter = d === 0;
            const isVisibleInCarousel = ad <= 2;

            const scale = isCenter
              ? isFocused && isCompactViewport
                ? 0.74
                : 1
              : 0.82 - 0.05 * (ad - 1);
            const blurPx =
              isCenter || prefersReducedMotion ? 0 : Math.min(ad * 3.5, 7);
            const opacity = isFocused
              ? isCenter
                ? 1
                : 0
              : isVisibleInCarousel
                ? isCenter
                  ? 1
                  : 0.72
                : 0;

            return (
              <div
                key={look.id}
                style={{
                  width: `${slideWidth}px`,
                  height: `${slideHeight}px`,
                  left: "50%",
                  top: "50%",
                  marginLeft: `${-slideWidth / 2}px`,
                  marginTop: `${-slideHeight / 2 + (isCompactViewport ? 6 : 20)}px`,
                  transform: `translateX(${d * stepPx}px) scale(${scale}) translateZ(${-ad * 40}px)`,
                  filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                  opacity,
                  zIndex: 10 - ad,
                  pointerEvents:
                    (isFocused && !isCenter) || !isVisibleInCarousel
                      ? "none"
                      : "auto",
                }}
                className="absolute transition-[transform,filter,opacity] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
              >
                {/* Backdrop Click Surface to Center / Focus */}
                <button
                  type="button"
                  tabIndex={isCenter || !isFocused ? 0 : -1}
                  aria-label={
                    isCenter
                      ? isFocused
                        ? `Escena ${look.index_label}: ${look.title}`
                        : `Explorar piezas de ${look.index_label}: ${look.title}`
                      : `Centrar ${look.index_label}: ${look.title}`
                  }
                  onClick={() => {
                    if (!isCenter) {
                      goToLook(idx);
                    } else if (!isFocused) {
                      setIsFocused(true);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (!isCenter) goToLook(idx);
                      else if (!isFocused) setIsFocused(true);
                    }
                  }}
                  className={`absolute inset-0 z-10 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--text-primary)] ${
                    isCenter
                      ? isFocused
                        ? "cursor-default"
                        : "cursor-zoom-in"
                      : "cursor-pointer"
                  }`}
                >
                  <span className="sr-only">
                    {isCenter
                      ? `Ver look ${look.title}`
                      : `Centrar look ${look.index_label}`}
                  </span>
                </button>

                <div className="relative flex h-full w-full items-end justify-center select-none">
                  {/* Studio floor contact shadow */}
                  <div
                    className="pointer-events-none absolute bottom-2 left-1/2 h-3.5 w-48 -translate-x-1/2 rounded-[100%] blur-[5px] sm:w-56"
                    style={{ backgroundColor: "var(--studio-floor-shadow)" }}
                  />

                  <div className="relative h-full w-full">
                    <Image
                      src={look.image_url}
                      alt={look.image_alt}
                      fill
                      preload={isCenter}
                      loading={isCenter ? undefined : "lazy"}
                      decoding="async"
                      sizes="(max-width: 768px) 64vw, 360px"
                      quality={92}
                      className="pointer-events-none object-contain object-bottom drop-shadow-[0_8px_20px_rgba(0,0,0,0.06)] select-none"
                    />
                  </div>

                  {/* Hotspot Pins on Active Focused Look */}
                  {isCenter &&
                    look.pins.map((pin, pinIdx) => {
                      const isHighlighted = activePinIndex === pinIdx;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPinIndex(pinIdx);
                            setHoveredPinIndex(-1);
                          }}
                          onMouseEnter={() => setHoveredPinIndex(pinIdx)}
                          onMouseLeave={() => setHoveredPinIndex(-1)}
                          aria-label={`Resaltar pieza ${pin.number}: ${pin.spot_label}`}
                          style={{
                            left: `${pin.x_percent}%`,
                            top: `${pin.y_percent}%`,
                            transitionDelay: isFocused
                              ? `${0.25 + pinIdx * 0.12}s`
                              : "0s",
                          }}
                          className={`group absolute z-20 -mt-4 -ml-4 grid h-8 w-8 cursor-pointer touch-manipulation place-items-center rounded-full font-mono text-xs font-semibold transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] before:absolute before:top-1/2 before:left-1/2 before:h-12 before:w-12 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-primary)] ${
                            isFocused ? "scale-100" : "pointer-events-none scale-0"
                          } ${
                            isHighlighted
                              ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)] shadow-[0_0_0_6px_rgba(200,122,75,0.28),0_4px_14px_rgba(0,0,0,0.3)]"
                              : "bg-[var(--surface-page)] text-[var(--text-primary)] shadow-[0_0_0_6px_var(--pin-halo),0_2px_10px_rgba(0,0,0,0.2)]"
                          }`}
                        >
                          {!prefersReducedMotion && isFocused && (
                            <span
                              aria-hidden="true"
                              className={`pointer-events-none absolute -inset-2 rounded-full border transition-opacity duration-300 ${
                                isHighlighted
                                  ? "animate-ping border-[var(--color-cta-primary)] opacity-75"
                                  : "border-[var(--text-primary)]/30 opacity-0 group-hover:opacity-100"
                              }`}
                            />
                          )}
                          <span className="relative z-10">{pin.number}</span>
                        </button>
                      );
                    })}
                </div>

                {/* Subtle Model Tag in Carousel Mode */}
                {!isFocused && (
                  <p className="mt-2 text-center font-mono text-xs tracking-[0.08em] text-[var(--text-secondary)] uppercase">
                    Look {look.index_label}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {/* Floating circular Close button on Tablet/Desktop */}
      <ShortcutTooltip label="Volver al lookbook" shortcut="Esc">
        <button
          type="button"
          onClick={unfocusLook}
          aria-label="Cerrar vista y volver al lookbook"
          className={`fixed top-24 right-[calc(min(380px,100vw)+24px)] z-30 hidden h-12 w-12 cursor-pointer place-items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-page)]/95 text-[var(--text-primary)] shadow-sm backdrop-blur-sm transition-all duration-400 hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)] md:grid lg:right-[calc(min(420px,100vw)+36px)] lg:h-11 lg:w-11 ${
            isFocused
              ? "pointer-events-auto opacity-100 delay-300"
              : "pointer-events-none opacity-0"
          }`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </ShortcutTooltip>

      <p
        className={`fixed bottom-7 left-9 z-20 hidden font-mono text-xs tracking-[0.16em] text-[var(--text-secondary)] uppercase transition-opacity duration-300 lg:block ${
          isFocused ? "opacity-100 delay-300" : "pointer-events-none opacity-0"
        }`}
      >
        Toca un punto para ver la pieza
      </p>

      {/* Bottom Runway Scrubber & Controls (collision-free mobile 2-tier layout) */}
      <div
        className={`safe-bottom-pad fixed inset-x-0 bottom-2 z-20 flex flex-col gap-2.5 px-4 transition-opacity duration-300 sm:bottom-5 sm:flex-row sm:items-center sm:gap-4 sm:px-9 ${
          isFocused ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:items-end sm:gap-2">
          {heroLooks.map((look, idx) => {
            const isActive = idx === lookIndex;
            return (
              <button
                key={look.id}
                type="button"
                onClick={() => goToLook(idx)}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Ver Look ${look.index_label}: ${look.title}`}
                className={`relative cursor-pointer touch-manipulation overflow-hidden pt-2 text-left font-mono text-xs tracking-[0.06em] whitespace-nowrap uppercase transition-[width,color,border-color] duration-300 before:absolute before:-inset-y-2 before:-inset-x-1 before:content-[''] ${
                  isActive
                    ? "min-w-0 flex-1 text-ellipsis border-t-2 border-[var(--text-primary)] font-semibold text-[var(--text-primary)] sm:w-44 sm:flex-none"
                    : "w-4 flex-none border-t border-[var(--text-primary)]/25 text-transparent sm:w-9 sm:text-[var(--text-secondary)] sm:hover:border-[var(--text-primary)] sm:hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="block truncate">
                  {isActive ? `${look.index_label} · ${look.title}` : look.index_label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
          <div className="flex items-center gap-1.5">
            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                aria-label={isAutoPlaying ? "Pausar carrusel" : "Reproducir carrusel"}
                aria-pressed={isAutoPlaying}
                className="grid h-12 w-12 cursor-pointer touch-manipulation place-items-center rounded-full border border-[var(--text-primary)] text-[var(--text-primary)] transition-colors hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)] lg:h-11 lg:w-11"
              >
                {isAutoPlaying ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            <ShortcutTooltip label="Look anterior" shortcut="←" placement="top">
              <button
                type="button"
                onClick={() => goToLook(lookIndex - 1)}
                aria-label="Look anterior"
                className="grid h-12 w-12 cursor-pointer touch-manipulation place-items-center rounded-full border border-[var(--text-primary)] text-[var(--text-primary)] transition-colors hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)] lg:h-11 lg:w-11"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </ShortcutTooltip>
          </div>

          <button
            type="button"
            onClick={() => setIsFocused(true)}
            className="inline-flex h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-[var(--color-cta-dark)] px-5 text-xs font-semibold text-[var(--color-cta-dark-ink)] sm:hidden"
          >
            Ver {lookPieces.length} piezas
          </button>

          <ShortcutTooltip label="Siguiente look" shortcut="→" placement="top">
            <button
              type="button"
              onClick={() => goToLook(lookIndex + 1)}
              aria-label="Siguiente look"
              className="grid h-12 w-12 cursor-pointer touch-manipulation place-items-center rounded-full border border-[var(--text-primary)] text-[var(--text-primary)] transition-colors hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)] lg:h-11 lg:w-11"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </ShortcutTooltip>
        </div>
      </div>

      {/* Chameleon "En este look" Bottom Sheet (Mobile) / Split Drawer (Tablet & Desktop) */}
      <aside
        aria-label="Piezas en este look"
        aria-hidden={!isFocused}
        inert={!isFocused}
        className={`fixed right-0 bottom-0 z-35 flex max-h-[64dvh] w-full flex-col rounded-t-2xl border-t border-[var(--border-subtle)] bg-[var(--surface-page)] shadow-[0_-18px_50px_rgba(0,0,0,0.16)] transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] md:top-0 md:h-dvh md:max-h-none md:w-[380px] md:rounded-none md:border-t-0 md:border-l md:shadow-[-20px_0_60px_rgba(0,0,0,0.08)] lg:w-[420px] ${
          isFocused
            ? "translate-x-0 translate-y-0 md:delay-150"
            : "pointer-events-none translate-y-[105%] md:translate-x-[105%] md:translate-y-0"
        }`}
      >
        <div
          aria-hidden="true"
          className="flex shrink-0 justify-center pt-2.5 pb-1 md:hidden"
        >
          <span className="h-1.5 w-11 rounded-full bg-[var(--text-primary)]/20" />
        </div>

        <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] px-5 pt-2 pb-3 md:px-6 md:pt-24 md:pb-3.5 lg:px-7">
          <h3 className="font-display text-xl font-bold tracking-[-0.03em] text-[var(--text-primary)]">
            En este look
          </h3>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tracking-[0.06em] text-[var(--text-secondary)] uppercase">
              {lookPieces.length} piezas
            </span>
            <button
              type="button"
              onClick={unfocusLook}
              aria-label="Cerrar panel"
              className="grid h-12 w-12 cursor-pointer touch-manipulation place-items-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-card)] md:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Pieces List with 48px mobile targets */}
        <ul className="flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto overscroll-contain px-5 md:px-6 lg:px-7">
          {lookPieces.map(({ pin, product }, idx) => {
            const chosenVariant = getChosenVariant(product);
            const inBagQty = getBagQtyForVariant(product.id, chosenVariant?.id);
            const atStockLimit =
              chosenVariant !== undefined && inBagQty >= chosenVariant.stock;
            const isHighlighted = activePinIndex === idx;
            const isAdded = justAddedId === product.id;

            return (
              <li
                key={pin.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                onClick={() => setSelectedPinIndex(idx)}
                onMouseEnter={() => setHoveredPinIndex(idx)}
                onMouseLeave={() => setHoveredPinIndex(-1)}
                className={`grid cursor-pointer grid-cols-[76px_1fr_auto] items-start gap-3.5 py-4.5 transition-colors ${
                  isHighlighted
                    ? "-mx-3 rounded-xl bg-gradient-to-r from-[var(--surface-card)] to-transparent px-3"
                    : ""
                }`}
              >
                <Link
                  href={`/producto/${product.slug}`}
                  className="relative h-[92px] w-[76px] shrink-0 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)]"
                >
                  <Image
                    src={product.image_url}
                    alt={product.image_alt}
                    fill
                    loading="lazy"
                    decoding="async"
                    sizes="76px"
                    quality={85}
                    className="object-cover object-center"
                  />
                  <span className="absolute top-1 right-1.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {pin.number}
                  </span>
                </Link>

                <div className="min-w-0">
                  <p className="font-mono text-xs tracking-[0.04em] text-[var(--text-secondary)] uppercase">
                    {pin.number} · {product.category.name}
                  </p>
                  <Link
                    href={`/producto/${product.slug}`}
                    className="mt-0.5 block truncate font-display text-base font-semibold tracking-tight text-[var(--text-primary)] hover:underline"
                  >
                    {product.name}
                  </Link>

                  {inBagQty > 0 && (
                    <div className="mt-1 flex items-center gap-1.5 font-mono text-xs">
                      <span className="font-semibold text-[var(--text-accent-accessible)]">
                        En bolsa ({inBagQty})
                      </span>
                      {atStockLimit && (
                        <span className="text-[var(--text-secondary)]">
                          · Máx. disponible
                        </span>
                      )}
                    </div>
                  )}

                  {/* Inline Size / Variant Selector Chips (48px mobile touch target) */}
                  {product.variants.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {product.variants.slice(0, 4).map((variant) => {
                        const isSelected = chosenVariant?.id === variant.id;
                        const soldOut = variant.stock <= 0;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            disabled={soldOut}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedVariants((prev) => ({
                                ...prev,
                                [product.id]: variant.id,
                              }));
                            }}
                            aria-pressed={isSelected}
                            className={`relative min-h-12 min-w-12 cursor-pointer touch-manipulation rounded-lg border px-3 font-mono text-xs transition-colors lg:min-h-9 lg:min-w-9 lg:px-2.5 ${
                              soldOut
                                ? "cursor-not-allowed border-[var(--border-subtle)] text-[var(--text-secondary)]/55 line-through"
                                : isSelected
                                  ? "border-[var(--text-primary)] bg-[var(--color-cta-dark)] text-[var(--color-cta-dark-ink)]"
                                  : "border-[var(--border-subtle)] bg-[var(--surface-card)]/60 text-[var(--text-primary)] hover:border-[var(--text-primary)]"
                            }`}
                          >
                            {variant.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-3">
                  <span className="font-mono text-sm font-semibold whitespace-nowrap text-[var(--text-primary)] tabular-nums">
                    {formatPEN(product.price_cents)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickAddPiece(product);
                    }}
                    disabled={atStockLimit}
                    aria-label={`Agregar ${product.name} a la bolsa`}
                    className={`relative grid h-12 w-12 cursor-pointer touch-manipulation place-items-center rounded-full border transition-colors lg:h-10 lg:w-10 ${
                      isAdded
                        ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                        : atStockLimit
                          ? "cursor-not-allowed border-[var(--border-subtle)] text-[var(--text-secondary)]/55"
                          : "border-[var(--text-primary)] text-[var(--text-primary)] hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)]"
                    }`}
                  >
                    {isAdded ? (
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Complete the Look Footer CTA */}
        <div className="safe-bottom-pad border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/75 px-5 pt-4 md:px-6 lg:px-7 lg:py-5">
          {statusNotice && (
            <p
              role="status"
              aria-live="polite"
              className="mb-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-1.5 text-xs text-[var(--text-primary)] shadow-sm"
            >
              {statusNotice}
            </p>
          )}

          <div>
            <h4 className="text-base font-bold text-[var(--text-primary)]">
              Completa el look
            </h4>
            <p className="mt-0.5 mb-3 text-sm text-[var(--text-secondary)]">
              Lleva las {lookPieces.length} piezas y ahorra{" "}
              {activeLook.bundle_discount_percent}%
            </p>
          </div>

          <div className="mb-3.5 flex items-baseline gap-2.5 whitespace-nowrap tabular-nums">
            <s className="font-mono text-sm whitespace-nowrap text-[var(--text-secondary)]">
              {formatPEN(bundleTotals.rawTotal)}
            </s>
            <strong className="font-mono text-2xl font-bold whitespace-nowrap text-[var(--text-primary)]">
              {formatPEN(bundleTotals.discountedTotal)}
            </strong>
            <span className="rounded-md bg-[var(--badge-discount-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--badge-discount-text)]">
              −{activeLook.bundle_discount_percent}%
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddFullBundle}
            className="inline-flex min-h-12 w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] px-5 py-3.5 text-sm font-semibold text-[var(--color-cta-primary-ink)] shadow-sm transition-colors hover:bg-[var(--color-cta-primary-hover)] active:scale-[0.98]"
          >
            <span>Agregar look completo →</span>
          </button>
          <p className="mt-2.5 text-center font-mono text-xs text-[var(--text-secondary)]">
            Lima 24–48 h · 7 días para cambios y devoluciones
          </p>
        </div>
      </aside>
    </div>
  );
}
