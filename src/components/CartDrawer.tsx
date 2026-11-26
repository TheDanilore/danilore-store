"use client";

import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  MessageCircle,
  Package,
  RotateCcw,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AdaptiveSheet,
  useSheetHeaderDrag,
} from "@/components/ui/AdaptiveSheet";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useCart } from "@/context/cart-context";
import { formatPEN } from "@/lib/format";
import { formatWeightLabel } from "@/lib/shipping";
import type { CartItem } from "@/types/database";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

interface UndoSnapshot {
  message: string;
  items: CartItem[];
  orderNote: string;
}

function CartDrawerContent({
  onStartHeaderDrag,
}: {
  onStartHeaderDrag: ReturnType<typeof useSheetHeaderDrag>;
}) {
  const {
    items,
    orderNote,
    setOrderNote,
    totalCount,
    subtotalCents,
    bundleDiscountCents,
    productsTotalCents,
    shipping,
    finalTotalCents,
    appliedBundleLabels,
    closeDrawer,
    changeVariant,
    updateQuantity,
    removeItem,
    clearCart,
    restoreSnapshot,
  } = useCart();

  const copyTimerRef = useRef<number | null>(null);
  const liveTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const [confirmClear, setConfirmClear] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [liveStatus, setLiveStatus] = useState("");
  const [mergeFeedback, setMergeFeedback] = useState<string | null>(null);
  const [undoState, setUndoState] = useState<UndoSnapshot | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (liveTimerRef.current !== null) window.clearTimeout(liveTimerRef.current);
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const announceLive = (msg: string) => {
    setLiveStatus(msg);
    if (liveTimerRef.current !== null) window.clearTimeout(liveTimerRef.current);
    liveTimerRef.current = window.setTimeout(() => setLiveStatus(""), 2400);
  };

  const queueUndoSnapshot = (message: string) => {
    setUndoState({
      message,
      items: items.map((line) => ({ ...line })),
      orderNote,
    });
    if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoState(null), 7000);
  };

  const handleUndo = () => {
    if (!undoState) return;
    restoreSnapshot(undoState.items, undoState.orderNote);
    announceLive("Acción deshecha en tu bolsa.");
    setUndoState(null);
    if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
  };

  const handleClose = () => {
    setConfirmClear(false);
    setCopyStatus("idle");
    setLiveStatus("");
    setMergeFeedback(null);
    closeDrawer();
  };

  const handleRemoveLine = (item: CartItem) => {
    queueUndoSnapshot(`${item.product.name} quitado`);
    removeItem(item.variant.id);
    announceLive(`${item.product.name} quitado de tu bolsa.`);
  };

  const handleDecrementLine = (item: CartItem) => {
    if (item.quantity <= 1) {
      queueUndoSnapshot(`${item.product.name} quitado`);
      updateQuantity(item.variant.id, -1);
      announceLive(`${item.product.name} quitado de tu bolsa.`);
      return;
    }
    updateQuantity(item.variant.id, -1);
  };

  const handleConfirmClearCart = () => {
    queueUndoSnapshot("Bolsa vaciada");
    clearCart();
    setConfirmClear(false);
    setDetailsOpen(false);
    announceLive("Bolsa vaciada. Puedes deshacer esta acción.");
  };

  const orderSummaryText = useMemo(() => {
    const lines = [
      "Hola Danilore Store, quiero coordinar este pedido:",
      "",
      ...items.map(
        (item) =>
          `• ${item.quantity}× ${item.product.name} (${item.variant.label} · ${item.variant.sku}) — ${formatPEN(
            item.product.price_cents * item.quantity
          )}`
      ),
      "",
    ];
    if (bundleDiscountCents > 0 && appliedBundleLabels.length > 0) {
      lines.push(
        `Descuento (${appliedBundleLabels.join(", ")}): -${formatPEN(
          bundleDiscountCents
        )}`
      );
    }
    const shippingAmountLabel =
      shipping.shippingCents !== null
        ? formatPEN(shipping.shippingCents)
        : "Por cotizar en WhatsApp";
    lines.push(
      `Envío Shalom (${shipping.tierLabel} · ${formatWeightLabel(
        shipping.totalWeightGrams
      )}): ${shippingAmountLabel} (agencia a agencia)`
    );
    if (orderNote.trim()) {
      lines.push(`Nota / personalización: ${orderNote.trim()}`);
    }
    lines.push(
      shipping.shippingCents !== null
        ? `Total estimado (inc. envío): ${formatPEN(finalTotalCents)}`
        : `Subtotal productos: ${formatPEN(productsTotalCents)} (+ envío por cotizar)`
    );
    return lines.join("\n");
  }, [
    items,
    bundleDiscountCents,
    appliedBundleLabels,
    shipping,
    orderNote,
    finalTotalCents,
    productsTotalCents,
  ]);

  const whatsappNumber = (
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "51936081881"
  ).replace(/\D/g, "");

  const whatsappUrl = useMemo(
    () =>
      whatsappNumber
        ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            orderSummaryText
          )}`
        : `https://wa.me/?text=${encodeURIComponent(orderSummaryText)}`,
    [whatsappNumber, orderSummaryText]
  );

  const handleCopySummary = async () => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    try {
      await navigator.clipboard.writeText(orderSummaryText);
      setCopyStatus("copied");
      announceLive("Resumen de pedido copiado al portapapeles.");
      copyTimerRef.current = window.setTimeout(() => setCopyStatus("idle"), 1800);
    } catch {
      setCopyStatus("error");
      setDetailsOpen(true);
      announceLive(
        "No se pudo copiar automáticamente; usa Confirmar pedido por WhatsApp."
      );
      copyTimerRef.current = window.setTimeout(() => setCopyStatus("idle"), 3500);
    }
  };

  const bagCountLabel =
    totalCount === 1 ? "1 producto" : `${totalCount} productos`;
  const compactDiscountLabel =
    appliedBundleLabels.length === 1
      ? appliedBundleLabels[0]
      : `${appliedBundleLabels.length} combos (−10%)`;

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-hidden md:h-dvh">
      <div role="status" aria-live="polite" className="sr-only">
        {liveStatus}
      </div>

      {/* Header (touch drag-to-dismiss enabled on empty header space on mobile) */}
      <div
        onPointerDown={(e) => {
          if (
            (e.target as HTMLElement).closest(
              "button, a, input, select, textarea"
            )
          ) {
            return;
          }
          onStartHeaderDrag?.(e);
        }}
        className="flex shrink-0 touch-pan-y items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3 sm:px-6 sm:py-4"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <ShoppingBag
            className="h-4 w-4 shrink-0 text-[var(--text-primary)]"
            aria-hidden="true"
          />
          <h2
            id="bag-drawer-title"
            className="font-display text-lg font-bold tracking-tight"
          >
            Tu bolsa
          </h2>
          <span className="rounded-full bg-[var(--surface-card)] px-2.5 py-0.5 text-xs font-semibold tabular-nums">
            {totalCount}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {items.length > 0 ? (
            confirmClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-11 cursor-pointer touch-manipulation rounded-full border border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-current/8"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClearCart}
                  className="min-h-11 cursor-pointer touch-manipulation rounded-full bg-[var(--text-accent-accessible)] px-3.5 text-xs font-semibold text-[var(--surface-page)] transition-opacity hover:opacity-90"
                >
                  Confirmar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-11 cursor-pointer touch-manipulation rounded-full px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-current/8 hover:text-[var(--text-primary)]"
              >
                Vaciar
              </button>
            )
          ) : null}

          <ShortcutTooltip label="Cerrar bolsa" shortcut="Esc">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar bolsa"
              className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:bg-[var(--color-cta-dark)] hover:text-[var(--color-cta-dark-ink)] lg:h-11 lg:w-11"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </ShortcutTooltip>
        </div>
      </div>

      {/* Scrollable Items Area (min-h-0 keeps mobile list flexible even with soft keyboard open) */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-3.5 sm:px-6 sm:py-5">
        {undoState ? (
          <div
            role="status"
            className="mb-3.5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-xs text-[var(--text-primary)]"
          >
            <span className="font-medium">{undoState.message}</span>
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex min-h-11 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full bg-[var(--color-cta-dark)] px-3.5 text-xs font-semibold text-[var(--color-cta-dark-ink)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Deshacer</span>
            </button>
          </div>
        ) : null}

        {mergeFeedback ? (
          <p
            role="status"
            className="mb-3.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)]/80 px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)]"
          >
            {mergeFeedback}
          </p>
        ) : null}

        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-card)]">
              <ShoppingBag
                className="h-6 w-6 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-[var(--text-primary)]">
              Tu bolsa está vacía
            </p>
            <p className="mt-1.5 max-w-xs text-sm text-[var(--text-secondary)]">
              Explora nuestras categorías o arma un combo de 3 productos con
              10% de descuento automático.
            </p>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link
                href="/catalogo?categoria=joyeria"
                onClick={handleClose}
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
              >
                Joyería &amp; Acero
              </Link>
              <Link
                href="/catalogo?categoria=regalos"
                onClick={handleClose}
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
              >
                Parejas &amp; Regalos
              </Link>
              <Link
                href="/catalogo?oferta=1"
                onClick={handleClose}
                className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
              >
                Ofertas (−%)
              </Link>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="mt-5 min-h-12 cursor-pointer rounded-full bg-[var(--color-cta-dark)] px-6 py-2.5 text-xs font-semibold text-[var(--color-cta-dark-ink)] lg:min-h-11"
            >
              Seguir explorando
            </button>
          </div>
        ) : (
          <ul className="space-y-3.5">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const atStockMax = item.quantity >= item.variant.stock;
                const variantImg = item.product.gallery?.find(
                  (img) => img.variant_id === item.variant.id
                );
                return (
                  <motion.li
                    key={item.variant.id}
                    layout="position"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                    className="flex gap-3.5 border-b border-[var(--border-subtle)] pb-3.5 last:border-b-0 last:pb-1"
                  >
                    <Link
                      href={`/producto/${item.product.slug}`}
                      onClick={handleClose}
                      aria-label={`Ver ficha de ${item.product.name}`}
                      className="relative block h-20 w-20 shrink-0 rounded-xl bg-[var(--surface-card)]"
                    >
                      <span className="relative block h-full w-full overflow-hidden rounded-xl">
                        <Image
                          src={variantImg?.image_url ?? item.product.image_url}
                          alt={variantImg?.image_alt ?? item.product.image_alt}
                          fill
                          loading="lazy"
                          decoding="async"
                          sizes="80px"
                          className="object-cover"
                        />
                      </span>
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/producto/${item.product.slug}`}
                            onClick={handleClose}
                            className="block truncate font-display text-sm font-semibold text-[var(--text-primary)] hover:underline"
                          >
                            {item.product.name}
                          </Link>

                          {item.product.variants.length > 1 ? (
                            <div className="relative mt-1 inline-block max-w-full">
                              <label
                                htmlFor={`cart-var-${item.variant.id}`}
                                className="sr-only"
                              >
                                Cambiar talla o variante de {item.product.name}
                              </label>
                              <select
                                id={`cart-var-${item.variant.id}`}
                                name={`cart_variant_${item.variant.id}`}
                                value={item.variant.id}
                                onChange={(e) => {
                                  const nextVar = item.product.variants.find(
                                    (v) => v.id === e.target.value
                                  );
                                  if (nextVar) {
                                    const { clamped, merged } = changeVariant(
                                      item.variant.id,
                                      nextVar
                                    );
                                    const notice = merged
                                      ? clamped
                                        ? `${item.product.name} combinado con ${nextVar.label} (ajustado al máximo ${nextVar.stock}).`
                                        : `${item.product.name} combinado con ${nextVar.label}.`
                                      : clamped
                                        ? `${item.product.name} cambiado a ${nextVar.label} (ajustado a ${nextVar.stock} disp.).`
                                        : `${item.product.name} cambiado a ${nextVar.label}.`;
                                    announceLive(notice);
                                    if (merged) {
                                      setMergeFeedback(notice);
                                      if (feedbackTimerRef.current !== null) {
                                        window.clearTimeout(feedbackTimerRef.current);
                                      }
                                      feedbackTimerRef.current = window.setTimeout(
                                        () => setMergeFeedback(null),
                                        3500
                                      );
                                    }
                                  }
                                }}
                                className="min-h-11 max-w-full cursor-pointer appearance-none rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] py-1.5 pr-8 pl-3 text-base font-medium text-[var(--text-primary)] sm:min-h-9 sm:text-xs"
                              >
                                {item.product.variants.map((v) => (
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
                              <ChevronDown
                                className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]"
                                aria-hidden="true"
                              />
                            </div>
                          ) : (
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {item.variant.label} · {item.variant.color_name}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveLine(item)}
                          aria-label={`Quitar ${item.product.name}`}
                          className="inline-flex h-12 w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-current/8 hover:text-[var(--text-primary)] lg:h-11 lg:w-11"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <QuantityStepper
                            quantity={item.quantity}
                            maxStock={item.variant.stock}
                            itemName={item.product.name}
                            onDecrement={() => handleDecrementLine(item)}
                            onIncrement={() =>
                              updateQuantity(item.variant.id, 1)
                            }
                          />
                          {atStockMax ? (
                            <span className="text-xs font-semibold text-[var(--text-accent-accessible)] tabular-nums">
                              Máx. {item.variant.stock}
                            </span>
                          ) : null}
                        </div>

                        <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                          {formatPEN(
                            item.product.price_cents * item.quantity
                          )}
                        </span>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Compact Sticky Checkout Bridge Footer (~165px default height on mobile) */}
      {items.length > 0 ? (
        <div className="safe-bottom-pad shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/85 px-5 pt-3 sm:px-6 sm:pt-4">
          {/* Shalom XXS (S/ 8.00) Evaluation Status */}
          <div
            className={`mb-2.5 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
              shipping.fitsInXXS
                ? "border-[var(--border-strong)] bg-[var(--surface-page)] text-[var(--text-primary)]"
                : "border-[var(--border-subtle)] bg-[var(--surface-page)]/85 text-[var(--text-secondary)]"
            }`}
          >
            <Package
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                shipping.fitsInXXS
                  ? "text-[var(--text-accent-accessible)]"
                  : "text-[var(--text-primary)]"
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 leading-snug">
              <p className="font-semibold text-[var(--text-primary)]">
                {shipping.fitsInXXS
                  ? "Califica para envío Shalom de S/ 8.00"
                  : shipping.shippingCents !== null
                    ? `Escala a ${shipping.tierLabel} · ${formatPEN(shipping.shippingCents)}`
                    : "Supera Paquete L (10 kg) · Cotizar por WhatsApp"}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] tabular-nums">
                {shipping.xxsStatusSummary}
                {!shipping.fitsInXXS && shipping.maxWeightGrams
                  ? ` · Peso est. ${formatWeightLabel(shipping.totalWeightGrams)} / ${formatWeightLabel(shipping.maxWeightGrams)}`
                  : ""}
              </p>
            </div>
          </div>

          {/* Compact Totals Summary */}
          <div className="space-y-1">
            {bundleDiscountCents > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs">
                <span className="text-[var(--text-secondary)] tabular-nums">
                  Subtotal {formatPEN(subtotalCents)}
                </span>
                <span className="font-semibold text-[var(--text-accent-accessible)] tabular-nums">
                  {compactDiscountLabel}: −{formatPEN(bundleDiscountCents)}
                </span>
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="text-[var(--text-secondary)]">
                Envío Shalom ({shipping.tierLabel} ·{" "}
                {formatWeightLabel(shipping.totalWeightGrams)})
              </span>
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                {shipping.shippingCents !== null
                  ? `+${formatPEN(shipping.shippingCents)}`
                  : "Por cotizar"}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-4">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {shipping.shippingCents !== null
                  ? `Total estimado (${bagCountLabel})`
                  : `Subtotal productos (${bagCountLabel})`}
              </span>
              <span className="whitespace-nowrap font-display text-lg font-bold text-[var(--text-primary)] tabular-nums">
                {formatPEN(
                  shipping.shippingCents !== null
                    ? finalTotalCents
                    : productsTotalCents
                )}
              </span>
            </div>
          </div>

          {/* Compact Disclosure & Utility Controls */}
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setDetailsOpen((prev) => !prev)}
              aria-expanded={detailsOpen}
              className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-page)] px-3.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-current/8"
            >
              <span>
                {orderNote.trim() ? "Nota adjunta · Envío" : "Nota y envío"}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  detailsOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[var(--border-strong)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-current/8"
            >
              {copyStatus === "copied" ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-[var(--text-accent-accessible)]"
                    aria-hidden="true"
                  />
                  <span>¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copiar resumen</span>
                </>
              )}
            </button>
          </div>

          {/* Expandable Note, Discount Rule & National Shipping Info */}
          {detailsOpen ? (
            <div className="mt-2.5 space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-page)] p-3">
              {bundleDiscountCents > 0 && appliedBundleLabels.length > 0 ? (
                <p className="text-xs leading-relaxed text-[var(--text-accent-accessible)]">
                  Incluye {appliedBundleLabels.join(" + ")} (10% sobre 1 unidad
                  por cada producto que completa un combo).
                </p>
              ) : null}

              <div>
                <label
                  htmlFor="cart-order-note"
                  className="block text-xs font-medium text-[var(--text-primary)]"
                >
                  Nota para tu pedido (opcional)
                </label>
                <input
                  id="cart-order-note"
                  name="cart_order_note"
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  data-hotkey-ignore="true"
                  maxLength={160}
                  placeholder="Ej. Empaque de regalo o referencia..."
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--color-cta-primary)] sm:text-xs"
                />
              </div>

              <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <p>
                  Envíos nacionales vía Shalom (2–4 días hábiles, tarifa
                  referencial agencia a agencia): XXS S/ 8 (hasta 250 g ·
                  15×10×10 cm), XS S/ 10, S S/ 12, M S/ 15 y L S/ 18. Delivery a
                  domicilio o destinos especiales se coordinan por WhatsApp.
                </p>
                <Link
                  href="/cambios-y-devoluciones"
                  onClick={handleClose}
                  className="mt-0.5 inline-flex min-h-11 items-center font-medium text-[var(--text-primary)] underline underline-offset-4"
                >
                  Ver política de cambios
                </Link>
              </div>
            </div>
          ) : null}

          {copyStatus === "error" ? (
            <p
              role="alert"
              className="mt-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] px-3 py-2 text-xs font-medium text-[var(--text-accent-accessible)]"
            >
              No se pudo copiar automáticamente; confirma tu pedido directo por
              WhatsApp.
            </p>
          ) : null}

          {/* Primary Checkout CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] py-3 text-sm font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Confirmar pedido por WhatsApp</span>
            <ExternalLink
              className="h-3.5 w-3.5 shrink-0 opacity-75"
              aria-hidden="true"
            />
            <span className="sr-only">(abre WhatsApp en nueva ventana)</span>
          </a>
        </div>
      ) : null}
    </div>
  );
}

export function CartDrawer() {
  const { isDrawerOpen, closeDrawer } = useCart();

  return (
    <AdaptiveSheet
      isOpen={isDrawerOpen}
      onClose={closeDrawer}
      desktopMode="drawer"
      maxWidthClass="max-w-md"
      ariaLabelledBy="bag-drawer-title"
      surfaceClassName="bg-[var(--surface-page)] text-[var(--text-primary)]"
      zIndexClass="z-[60]"
    >
      <CartDrawerBody />
    </AdaptiveSheet>
  );
}

function CartDrawerBody() {
  const onStartHeaderDrag = useSheetHeaderDrag();
  return <CartDrawerContent onStartHeaderDrag={onStartHeaderDrag} />;
}
