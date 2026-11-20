"use client";

import {
  Check,
  Copy,
  MessageCircle,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdaptiveSheet } from "@/components/ui/AdaptiveSheet";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useCart } from "@/context/cart-context";
import { formatPEN } from "@/lib/format";

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function CartDrawer() {
  const {
    items,
    orderNote,
    setOrderNote,
    totalCount,
    subtotalCents,
    bundleDiscountCents,
    finalTotalCents,
    appliedBundleLabels,
    isDrawerOpen,
    closeDrawer,
    changeVariant,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const copyTimerRef = useRef<number | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [liveStatus, setLiveStatus] = useState("");

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    setConfirmClear(false);
    setCopyStatus("idle");
    setLiveStatus("");
    closeDrawer();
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
    if (orderNote.trim()) {
      lines.push(`Nota / personalización: ${orderNote.trim()}`);
    }
    lines.push(`Total estimado: ${formatPEN(finalTotalCents)}`);
    return lines.join("\n");
  }, [items, bundleDiscountCents, appliedBundleLabels, orderNote, finalTotalCents]);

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
      setLiveStatus("Resumen de pedido copiado al portapapeles.");
      copyTimerRef.current = window.setTimeout(() => setCopyStatus("idle"), 1800);
    } catch {
      setCopyStatus("error");
      setLiveStatus(
        "No se pudo copiar automáticamente; usa Enviar pedido por WhatsApp."
      );
      copyTimerRef.current = window.setTimeout(() => setCopyStatus("idle"), 3000);
    }
  };

  const bagCountLabel = totalCount === 1 ? "1 pieza" : `${totalCount} piezas`;

  return (
    <AdaptiveSheet
      isOpen={isDrawerOpen}
      onClose={handleClose}
      desktopMode="drawer"
      maxWidthClass="max-w-md"
      ariaLabelledBy="bag-drawer-title"
      surfaceClassName="bg-[var(--surface-page)] text-[var(--text-primary)]"
      zIndexClass="z-[60]"
    >
      <div className="flex min-h-0 flex-1 flex-col justify-between overflow-hidden md:h-dvh">
        <div role="status" aria-live="polite" className="sr-only">
          {liveStatus || `Bolsa con ${bagCountLabel}.`}
        </div>

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-6 sm:py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag
              className="h-4 w-4 text-[var(--text-primary)]"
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

        {/* Items */}
        <div className="min-h-[180px] flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5">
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
                Explora las categorías destacadas o arma un look completo con
                10% de descuento automático.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Link
                  href="/catalogo?categoria=moda"
                  onClick={handleClose}
                  className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                >
                  Moda
                </Link>
                <Link
                  href="/catalogo?categoria=calzado"
                  onClick={handleClose}
                  className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                >
                  Calzado
                </Link>
                <Link
                  href="/lookbook"
                  onClick={handleClose}
                  className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                >
                  Lookbook (−10%)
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
            <ul className="space-y-4">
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
                      className="flex gap-4 border-b border-[var(--border-subtle)] pb-4"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-card)]">
                        <Link
                          href={`/producto/${item.product.slug}`}
                          onClick={handleClose}
                          aria-label={`Ver ficha de ${item.product.name}`}
                          className="relative block h-full w-full"
                        >
                          <Image
                            src={variantImg?.image_url ?? item.product.image_url}
                            alt={variantImg?.image_alt ?? item.product.image_alt}
                            fill
                            loading="lazy"
                            decoding="async"
                            sizes="80px"
                            className="object-cover"
                          />
                        </Link>
                      </div>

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
                              <label
                                htmlFor={`cart-var-${item.variant.id}`}
                                className="mt-1 block w-full max-w-full"
                              >
                                <span className="sr-only">
                                  Cambiar talla o variante de {item.product.name}
                                </span>
                                <select
                                  id={`cart-var-${item.variant.id}`}
                                  name={`cart_variant_${item.variant.id}`}
                                  value={item.variant.id}
                                  onChange={(e) => {
                                    const nextVar = item.product.variants.find(
                                      (v) => v.id === e.target.value
                                    );
                                    if (nextVar) {
                                      const { clamped } = changeVariant(
                                        item.variant.id,
                                        nextVar
                                      );
                                      setLiveStatus(
                                        clamped
                                          ? `${item.product.name} cambiado a ${nextVar.label}. Cantidad ajustada al máximo disponible (${nextVar.stock}).`
                                          : `${item.product.name} cambiado a ${nextVar.label}.`
                                      );
                                    }
                                  }}
                                  className="min-h-12 w-full min-w-0 max-w-full cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/70 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] lg:min-h-10"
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
                              </label>
                            ) : (
                              <p className="text-xs text-[var(--text-secondary)]">
                                {item.variant.label} · {item.variant.color_name}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              removeItem(item.variant.id);
                              setLiveStatus(
                                `${item.product.name} quitado de tu bolsa.`
                              );
                            }}
                            aria-label={`Quitar ${item.product.name}`}
                            className="inline-flex h-12 w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-card)] hover:text-[var(--text-primary)] lg:h-11 lg:w-11"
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
                              onDecrement={() =>
                                updateQuantity(item.variant.id, -1)
                              }
                              onIncrement={() =>
                                updateQuantity(item.variant.id, 1)
                              }
                            />
                            {atStockMax ? (
                              <span className="text-xs font-semibold text-[var(--text-accent-accessible)] tabular-nums">
                                Máx. {item.variant.stock} disp.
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

        {/* Sticky Checkout Bridge Footer */}
        {items.length > 0 ? (
          <div className="safe-bottom-pad shrink-0 border-t border-[var(--border-subtle)] bg-[var(--surface-card)]/75 px-5 pt-4 sm:px-6 sm:pt-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[var(--text-secondary)]">Subtotal</span>
                <span className="whitespace-nowrap font-medium text-[var(--text-primary)] tabular-nums">
                  {formatPEN(subtotalCents)}
                </span>
              </div>
              {bundleDiscountCents > 0 && appliedBundleLabels.length > 0 ? (
                <div className="flex items-center justify-between gap-4 font-semibold text-[var(--text-accent-accessible)]">
                  <span>Descuento · {appliedBundleLabels.join(" + ")}</span>
                  <span className="whitespace-nowrap tabular-nums">
                    −{formatPEN(bundleDiscountCents)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-2">
                <span className="font-semibold text-[var(--text-primary)]">
                  Total estimado ({bagCountLabel})
                </span>
                <span className="whitespace-nowrap font-display text-lg font-bold text-[var(--text-primary)] tabular-nums">
                  {formatPEN(finalTotalCents)}
                </span>
              </div>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              {whatsappNumber
                ? "Todo pedido se despacha por Olva o Shalom a nivel nacional (2–4 días hábiles); evaluamos envío gratis según tu pedido al confirmar por WhatsApp. Pagas por Yape, Plin o tarjeta."
                : "Envíos a todo el Perú (2–4 días hábiles) · Yape, Plin o tarjeta tras confirmar stock. Usa «Copiar resumen» o contáctanos por WhatsApp."}{" "}
              <Link
                href="/cambios-y-devoluciones"
                onClick={handleClose}
                className="font-medium text-[var(--text-primary)] underline"
              >
                Ver política de cambios
              </Link>
            </p>

            <div className="mt-2.5">
              <label htmlFor="cart-order-note" className="sr-only">
                Nota o personalización para tu pedido
              </label>
              <input
                id="cart-order-note"
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                data-hotkey-ignore="true"
                maxLength={160}
                placeholder="Nota opcional (ej. regalo o referencia de entrega)..."
                className="min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--color-cta-primary)] focus:outline-none"
              />
            </div>

            {copyStatus === "error" ? (
              <p
                role="alert"
                className="mt-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-page)] px-3 py-2 text-xs font-medium text-[var(--text-accent-accessible)]"
              >
                No se pudo copiar al portapapeles; envía tu pedido directo por
                WhatsApp.
              </p>
            ) : null}

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-cta-primary)] py-3 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>
                  {whatsappNumber
                    ? "Enviar pedido por WhatsApp (+51 936 081 881)"
                    : "Enviar pedido por WhatsApp"}
                </span>
              </a>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-black/5 lg:min-h-11"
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

                {confirmClear ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="min-h-12 cursor-pointer touch-manipulation rounded-full border border-[var(--border-strong)] px-3.5 text-xs font-semibold text-[var(--text-primary)] lg:min-h-11"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setConfirmClear(false);
                        setLiveStatus("Bolsa vaciada.");
                      }}
                      className="min-h-12 cursor-pointer touch-manipulation rounded-full bg-[var(--text-accent-accessible)] px-4 text-xs font-semibold text-[var(--surface-page)] lg:min-h-11"
                    >
                      Confirmar
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="min-h-12 cursor-pointer touch-manipulation rounded-full border border-[var(--border-strong)] px-4 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-black/5 lg:min-h-11"
                  >
                    Vaciar
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AdaptiveSheet>
  );
}
