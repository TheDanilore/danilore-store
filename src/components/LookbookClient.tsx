"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { resolveDefaultVariant, useCart } from "@/context/cart-context";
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
  const { items, addItem, addBundle, openDrawer } = useCart();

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

  // Autoplay pause when hovered or focused
  useEffect(() => {
    if (
      !isAutoPlaying ||
      isFocused ||
      isHoveredOnCarousel ||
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
    [heroLooks.length],
  );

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
          Boolean(entry.product),
      );
  }, [activeLook, productById]);

  const getChosenVariant = (
    product: ProductWithDetails,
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
    variantId?: string,
  ): number => {
    const line = items.find(
      (item) =>
        item.product.id === productId &&
        (item.variant?.id ?? "default") === (variantId ?? "default"),
    );
    return line?.quantity ?? 0;
  };

  const bundleTotals = useMemo(() => {
    const rawTotal = lookPieces.reduce(
      (sum, entry) => sum + entry.product.price_cents,
      0,
    );
    const discountRate = activeLook
      ? activeLook.bundle_discount_percent / 100
      : 0.1;
    const discountedTotal = Math.round(rawTotal * (1 - discountRate));
    return { rawTotal, discountedTotal };
  }, [activeLook, lookPieces]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "SELECT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (event.key === "Escape" && isFocused) {
        setIsFocused(false);
        setSelectedPinIndex(-1);
        setHoveredPinIndex(-1);
        setStatusNotice(null);
        return;
      }
      if (event.key === "ArrowRight") {
        goToLook(lookIndex + 1);
      } else if (event.key === "ArrowLeft") {
        goToLook(lookIndex - 1);
      } else if (event.key === "Enter" && !isFocused) {
        setIsFocused(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goToLook, isFocused, lookIndex]);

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
      window.setTimeout(() => {
        setStatusNotice(null);
      }, 2400);
    } else if (result.atLimit) {
      setStatusNotice(
        `Ya tienes el máximo disponible en stock para ${product.name}.`
      );
      window.setTimeout(() => {
        setStatusNotice(null);
      }, 3000);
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
      window.setTimeout(() => setStatusNotice(null), 3000);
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
    window.setTimeout(() => setStatusNotice(null), 3000);
    openDrawer();
  };

  if (!activeLook) return null;

  const isMobile = viewportSize.width < 1024;
  const slideHeight = isMobile
    ? Math.min(Math.round(viewportSize.height * 0.72), 620)
    : Math.min(Math.round(viewportSize.height * 0.88), 900);
  const slideWidth = isMobile
    ? Math.round(slideHeight * 0.42)
    : Math.round(slideHeight * 0.4);
  const stepPx = isMobile ? slideWidth * 1.3 : Math.max(slideWidth * 1.45, 420);
  const totalLooks = heroLooks.length;
  const half = Math.floor(totalLooks / 2);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#F5F5F7] text-[#111111] selection:bg-[#111111] selection:text-white">
      {/* Top Floating Navigation matching Danilore Store signature style (media_1794876344569_509dcf97.jpg) */}
      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 pt-4 sm:px-8 sm:pt-5">
        {/* Left Studio Pill */}
        <nav
          aria-label="Navegación principal"
          className="studio-pill flex items-center gap-3.5 sm:gap-5 rounded-full border border-white/12 px-4 py-2 sm:px-5 sm:py-2.5 text-[#F5F3EE] shadow-[0_12px_32px_rgba(0,0,0,0.22)]"
        >
          <Link
            href="/"
            className="whitespace-nowrap shrink-0 font-display text-sm sm:text-base font-bold tracking-tight text-[#F5F3EE] hover:opacity-85 transition-opacity"
          >
            Danilore Store
          </Link>

          <div className="hidden sm:flex items-center gap-4 sm:gap-6 text-xs sm:text-sm">
            <Link
              href="/"
              className="text-[#C7C2B9] hover:text-[#F5F3EE] transition-colors"
            >
              Inicio
            </Link>
            <Link
              href="/lookbook"
              aria-current="page"
              className="font-semibold text-[#E3A77D]"
            >
              Lookbook
            </Link>
            <Link
              href="/vitrina"
              className="text-[#C7C2B9] hover:text-[#F5F3EE] transition-colors"
            >
              Vitrina
            </Link>
            <Link
              href="/#catalogo"
              className="text-[#C7C2B9] hover:text-[#F5F3EE] transition-colors"
            >
              Catálogo
            </Link>
          </div>
        </nav>

        {/* Right Actions: Direct WhatsApp + Search + Cart matching media_1794876344569_509dcf97.jpg */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="https://wa.me/51936081881?text=Hola%20Danilore%20Store%2C%20quiero%20hacer%20una%20consulta"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp y pedidos: +51 936 081 881"
            className="hidden min-[520px]:inline-flex items-center gap-1.5 rounded-full border border-[#DCDCE0] bg-white/95 px-3 py-1.5 font-mono text-[11px] font-medium text-[#111111] shadow-xs backdrop-blur-xs transition-colors hover:border-[#111111]"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            <span className="hidden md:inline">WhatsApp:</span>
            <span className="font-semibold">+51 936 081 881</span>
          </a>

          <Link
            href="/#catalogo"
            aria-label="Buscar piezas en el catálogo"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full studio-pill border border-white/12 text-white shadow-md transition-colors hover:border-white/30"
          >
            <Search className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir bolsa de compras (${items.length} productos)`}
            className="studio-light-pill flex items-center gap-2 rounded-full border border-[#141413]/12 bg-white/95 px-4 py-2 text-xs sm:text-sm font-medium text-[#141413] shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-[#141413]/30 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            <span>Bolsa</span>
            <span className="grid h-4.5 min-w-[18px] place-items-center rounded-full bg-[#111111] px-1 font-mono text-[11px] font-semibold text-white">
              {items.length}
            </span>
          </button>
        </div>
      </header>

      {/* Top-Left Runway Title matching media_1794876344569_509dcf97.jpg */}
      <div
        className={`fixed left-4 top-24 z-20 max-w-md transition-opacity duration-500 sm:left-9 ${
          isFocused ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#111111] sm:text-5xl leading-tight">
          Mira el look.
        </h1>
        <p className="mt-2.5 max-w-[340px] text-xs leading-relaxed text-[#6B6B70]">
          Seis looks estilizados de pies a cabeza. Toca un look o marcador para
          ver cada pieza.
        </p>
      </div>

      {/* Focused Look Editorial Title in Shop mode (clean, no extra subcopy clutter) */}
      <div
        className={`fixed left-4 top-24 z-20 max-w-sm transition-opacity duration-500 sm:left-9 ${
          isFocused
            ? "pointer-events-auto opacity-100 delay-150"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#6B6B70]">
            LOOK {activeLook.index_label}
          </span>
          <button
            type="button"
            onClick={() => {
              setIsFocused(false);
              setSelectedPinIndex(-1);
              setHoveredPinIndex(-1);
            }}
            className="inline-flex cursor-pointer items-center gap-1 border-b border-[#111111] pb-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] transition-opacity hover:opacity-70 lg:hidden"
          >
            ← Volver
          </button>
        </div>
        <h2 className="mt-1 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] text-[#111111] sm:text-5xl lg:text-6xl">
          {activeLook.title}
        </h2>
        <button
          type="button"
          onClick={() => {
            setIsFocused(false);
            setSelectedPinIndex(-1);
            setHoveredPinIndex(-1);
          }}
          className="mt-4 hidden cursor-pointer items-center gap-1.5 border-b border-[#111111] pb-0.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#111111] transition-opacity hover:opacity-70 lg:inline-flex"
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
              ? "-translate-y-[14dvh] lg:-translate-x-[14vw] lg:translate-y-0"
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
              ? isFocused && isMobile
                ? 0.76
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
                  marginTop: `${-slideHeight / 2 + (isMobile ? 14 : 20)}px`,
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
                {/* Backdrop Click Surface to Centering/Focusing */}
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
                  className={`absolute inset-0 z-10 select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111] ${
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

                <div className="relative h-full w-full select-none flex items-end justify-center">
                  {/* Studio floor contact shadow matching Runway (1).html line 129 */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-48 sm:w-56 h-3.5 rounded-[100%] bg-black/15 blur-[5px] pointer-events-none" />

                  {/* Model figure standing seamlessly on cyclorama floor */}
                  <div className="relative h-full w-full">
                    <Image
                      src={look.image_url}
                      alt={look.image_alt}
                      fill
                      priority={ad <= 1}
                      sizes="(max-width: 1024px) 68vw, 360px"
                      quality={92}
                      className="object-contain object-bottom pointer-events-none select-none drop-shadow-[0_8px_20px_rgba(0,0,0,0.06)]"
                    />
                  </div>

                  {/* Hotspot Pins on Active Focused Look matching Runway (1).html */}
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
                          className={`group absolute z-20 -ml-4 -mt-4 grid h-8 w-8 cursor-pointer place-items-center rounded-full font-mono text-[11px] font-semibold transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] before:absolute before:-inset-2 before:content-[''] ${
                            isFocused ? "scale-100" : "pointer-events-none scale-0"
                          } ${
                            isHighlighted
                              ? "bg-[#111111] text-white shadow-[0_0_0_6px_rgba(17,17,17,0.22),0_4px_14px_rgba(0,0,0,0.3)]"
                              : "bg-white/95 text-[#111111] shadow-[0_0_0_6px_rgba(255,255,255,0.45),0_2px_10px_rgba(0,0,0,0.2)]"
                          }`}
                        >
                          {/* Living Radar Ring Pulse matching Image 1 */}
                          {!prefersReducedMotion && isFocused && (
                            <>
                              <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute -inset-2.5 rounded-full border transition-all duration-300 ${
                                  isHighlighted
                                    ? "border-[#111111]/80 scale-100 opacity-100"
                                    : "border-[#111111]/25 opacity-0 group-hover:opacity-100"
                                }`}
                              />
                              {isHighlighted && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -inset-4 rounded-full border border-white/70 bg-white/10 animate-ping opacity-60"
                                />
                              )}
                            </>
                          )}
                          <span className="relative z-10">{pin.number}</span>
                        </button>
                      );
                    })}
                </div>

                {/* Subtle Model Tag in Carousel Mode */}
                {!isFocused && (
                  <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#6B6B70] opacity-50">
                    Look {look.index_label}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {/* Floating circular Close button on Desktop matching Runway (1).html line 42 */}
      <button
        type="button"
        onClick={() => {
          setIsFocused(false);
          setSelectedPinIndex(-1);
          setHoveredPinIndex(-1);
        }}
        aria-label="Cerrar vista y volver al lookbook"
        className={`fixed top-24 right-[calc(min(420px,100vw)+36px)] z-30 hidden h-11 w-11 cursor-pointer place-items-center rounded-full border border-[#B9B9BE] bg-white/90 text-[#111111] shadow-sm backdrop-blur-sm transition-all duration-400 hover:bg-[#111111] hover:text-white lg:grid ${
          isFocused
            ? "pointer-events-auto opacity-100 delay-300"
            : "pointer-events-none opacity-0"
        }`}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <p
        className={`fixed bottom-7 left-9 z-20 hidden font-mono text-[11px] uppercase tracking-[0.16em] text-[#6B6B70] transition-opacity duration-300 lg:block ${
          isFocused ? "opacity-100 delay-300" : "pointer-events-none opacity-0"
        }`}
      >
        Toca un punto para ver la pieza
      </p>

      {/* Bottom Runway Progress Scrubber & Controls */}
      <div
        className={`fixed inset-x-0 bottom-5 z-20 flex items-center gap-3 px-4 transition-opacity duration-300 sm:gap-4 sm:px-9 ${
          isFocused ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex min-w-0 flex-1 items-end gap-2.5 sm:gap-3">
          <div
            aria-hidden="true"
            className="grid h-8 w-8 sm:h-9 sm:w-9 shrink-0 place-items-center rounded-full bg-[#111111] text-white font-display text-xs font-bold shadow-xs select-none"
          >
            D
          </div>
          <div className="flex min-w-0 flex-1 items-end gap-1.5 sm:gap-2">
            {heroLooks.map((look, idx) => {
            const isActive = idx === lookIndex;
            return (
              <button
                key={look.id}
                type="button"
                onClick={() => goToLook(idx)}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Ver Look ${look.index_label}: ${look.title}`}
                className={`flex-none cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap pt-2.5 text-left font-mono text-[11px] uppercase tracking-[0.06em] transition-[width,color,border-color] duration-300 relative before:absolute before:-inset-y-2 before:-inset-x-1 before:content-[''] ${
                  isActive
                    ? "w-28 border-t-2 border-[#111111] font-semibold text-[#111111] sm:w-44"
                    : "w-6 border-t border-[#C4C4C9] text-[#6B6B70] hover:border-[#111111] hover:text-[#111111] sm:w-9"
                }`}
              >
                {isActive ? `${look.index_label} ${look.title}` : look.index_label}
              </button>
            );
          })}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setIsAutoPlaying((prev) => !prev)}
              aria-label={isAutoPlaying ? "Pausar carrusel" : "Reproducir carrusel"}
              aria-pressed={isAutoPlaying}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#111111] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white sm:h-11 sm:w-11"
            >
              {isAutoPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => goToLook(lookIndex - 1)}
            aria-label="Look anterior"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#111111] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white sm:h-11 sm:w-11"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goToLook(lookIndex + 1)}
            aria-label="Siguiente look"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#111111] text-[#111111] transition-colors hover:bg-[#111111] hover:text-white sm:h-11 sm:w-11"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Right-Hand "En este look" Drawer (Crisp White Luxury Studio Style matching Runway (1).html) */}
      <aside
        aria-label="Piezas en este look"
        aria-hidden={!isFocused}
        inert={!isFocused}
        className={`fixed bottom-0 right-0 z-35 flex h-[58dvh] w-full flex-col border-t border-[#DCDCE0] bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.06)] transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] lg:top-0 lg:h-dvh lg:w-[420px] lg:border-l lg:border-t-0 ${
          isFocused
            ? "translate-x-0 translate-y-0 lg:delay-150"
            : "pointer-events-none translate-y-[105%] lg:translate-x-[105%] lg:translate-y-0"
        }`}
      >
        <div className="flex items-baseline justify-between border-b border-[#DCDCE0] px-6 pb-3 pt-4 lg:px-7 lg:pb-3.5 lg:pt-24">
          <h3 className="font-display text-xl font-extrabold tracking-[-0.03em] text-[#111111]">
            En este look
          </h3>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#6B6B70]">
              {lookPieces.length} piezas
            </span>
            <button
              type="button"
              onClick={() => {
                setIsFocused(false);
                setSelectedPinIndex(-1);
                setHoveredPinIndex(-1);
              }}
              aria-label="Cerrar panel"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#DCDCE0] text-[#111111] transition-colors hover:bg-[#F5F5F7] lg:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Pieces List with Inline Size Pills + Pin Highlight Sync */}
        <ul className="flex-1 divide-y divide-[#DCDCE0] overflow-y-auto px-6 lg:px-7 [scrollbar-width:thin] [scrollbar-color:#DCDCE0_transparent]">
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
                className={`grid grid-cols-[76px_1fr_auto] items-start gap-3.5 py-4.5 transition-colors cursor-pointer ${
                  isHighlighted
                    ? "bg-gradient-to-r from-[#F5F5F7] to-transparent -mx-3 px-3 rounded-md"
                    : ""
                }`}
              >
                <Link
                  href={`/producto/${product.slug}`}
                  className="relative h-[92px] w-[76px] shrink-0 overflow-hidden rounded bg-[#F5F5F7] border border-[#EBEBEF]"
                >
                  <Image
                    src={product.image_url}
                    alt={product.image_alt}
                    fill
                    sizes="76px"
                    quality={85}
                    className="object-cover object-center"
                  />
                  <span className="absolute right-1.5 top-1 font-mono text-[11px] font-semibold text-[#111111]">
                    {pin.number}
                  </span>
                </Link>

                <div className="min-w-0">
                  <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#6B6B70]">
                    {pin.number} · {product.category.name}
                  </p>
                  <Link
                    href={`/producto/${product.slug}`}
                    className="mt-0.5 block truncate font-display text-sm font-semibold tracking-tight text-[#111111] hover:underline"
                  >
                    {product.name}
                  </Link>

                  {inBagQty > 0 && (
                    <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px]">
                      <span className="font-medium text-[#111111]">
                        En bolsa ({inBagQty})
                      </span>
                      {atStockLimit && (
                        <span className="text-[#6B6B70]">· Máx. disponible</span>
                      )}
                    </div>
                  )}

                  {/* Inline Size / Variant Selector Pills matching Runway (1).html lines 66-68 */}
                  {product.variants.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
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
                            className={`min-w-[28px] h-6 px-1.5 cursor-pointer rounded-[3px] border font-mono text-[11px] transition-colors ${
                              soldOut
                                ? "cursor-not-allowed border-[#DCDCE0] text-[#6B6B70]/40 line-through"
                                : isSelected
                                  ? "border-[#111111] bg-[#111111] text-white"
                                  : "border-[#DCDCE0] bg-white text-[#111111] hover:border-[#111111]"
                            }`}
                          >
                            {variant.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-3.5">
                  <span className="whitespace-nowrap font-mono text-xs font-semibold text-[#111111] tabular-nums">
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
                    className={`grid h-8 w-8 cursor-pointer place-items-center rounded-full border transition-colors ${
                      isAdded
                        ? "border-[#111111] bg-[#111111] text-white"
                        : atStockLimit
                          ? "cursor-not-allowed border-[#DCDCE0] text-[#6B6B70]/40"
                          : "border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white"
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

        {/* Complete the Look Footer CTA matching Runway (1).html lines 72-78 */}
        <div className="border-t border-[#DCDCE0] bg-[#F5F5F7] px-6 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:px-7 lg:py-5">
          <div>
            <h4 className="text-sm font-bold text-[#111111]">
              Completa el look
            </h4>
            <p className="text-xs text-[#6B6B70] mt-0.5 mb-3.5">
              Lleva las {lookPieces.length} piezas y ahorra{" "}
              {activeLook.bundle_discount_percent}%
            </p>
          </div>

          <div className="flex items-baseline gap-3 mb-3.5 whitespace-nowrap tabular-nums">
            <s className="whitespace-nowrap font-mono text-sm text-[#6B6B70]">
              {formatPEN(bundleTotals.rawTotal)}
            </s>
            <strong className="whitespace-nowrap font-mono text-2xl font-bold text-[#111111]">
              {formatPEN(bundleTotals.discountedTotal)}
            </strong>
          </div>

          <button
            type="button"
            onClick={handleAddFullBundle}
            className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] bg-[#111111] px-5 py-4 text-sm font-semibold text-white transition-transform hover:bg-black active:scale-[0.98] shadow-sm"
          >
            <span>Agregar look completo →</span>
          </button>

          <a
            href={`https://wa.me/51936081881?text=${encodeURIComponent(
              `Hola Danilore Store, deseo coordinar el pedido del look completo "${activeLook.title}" (${lookPieces.length} piezas con ${activeLook.bundle_discount_percent}% desc.) por ${formatPEN(bundleTotals.discountedTotal)}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] border border-[#111111] bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>Pedir por WhatsApp (+51 936 081 881)</span>
          </a>

          <p className="mt-2.5 text-center font-mono text-[11px] text-[#6B6B70]">
            Lima 24–48 h · WhatsApp:{" "}
            <a
              href="https://wa.me/51936081881"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#111111] underline underline-offset-2 hover:text-[#C87A4B]"
            >
              +51 936 081 881
            </a>{" "}
            · 7 días para cambios
          </p>
        </div>
      </aside>

      {/* Floating Center Toast matching Runway (1).html line 79 */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed left-1/2 bottom-20 -translate-x-1/2 z-50 rounded-full bg-[#111111] text-white px-5 py-2.5 font-mono text-xs font-medium shadow-2xl transition-all duration-300 pointer-events-none ${
          statusNotice
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        {statusNotice}
      </div>
    </div>
  );
}
