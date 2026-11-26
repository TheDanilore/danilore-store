"use client";

import { ArrowRight, MessageCircle, Moon, Sun, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { createPortal } from "react-dom";
import { BrandLogo } from "@/components/BrandLogo";
import { useCatalog } from "@/context/catalog-context";
import { useTheme } from "@/context/theme-context";
import { useDialogAccessibility } from "@/hooks/use-dialog-accessibility";
import { usePointerCapabilities } from "@/hooks/use-pointer-capabilities";

interface NavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function NavDrawer({ isOpen, onClose }: NavDrawerProps) {
  const pathname = usePathname();
  const { categories } = useCatalog();
  const { theme, setTheme } = useTheme();
  const { prefersReducedMotion } = usePointerCapabilities();
  const drawerRef = useRef<HTMLElement>(null);

  useDialogAccessibility(isOpen, onClose, drawerRef);

  if (typeof document === "undefined") return null;

  const primaryLinks = [
    {
      href: "/",
      label: "Inicio",
      hint: "Destacados, categorías y combos",
      active: pathname === "/",
    },
    {
      href: "/catalogo",
      label: "Catálogo completo",
      hint: "Filtrar por categoría, precio y stock",
      active: pathname === "/catalogo",
    },
    {
      href: "/catalogo?oferta=1",
      label: "Ofertas",
      hint: "Productos con descuento activo",
      active: false,
    },
    {
      href: "/#combos",
      label: "Combos (−10%)",
      hint: "Packs de 3 productos con ahorro",
      active: false,
    },
  ];

  return createPortal(
    <AnimatePresence>
      {isOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-nav-title"
          className="fixed inset-0 z-50 flex justify-start"
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[var(--surface-scrim)] backdrop-blur-[2px]"
          />

          {/* Light-First Slide-Over Navigation Drawer */}
          <motion.aside
            ref={drawerRef}
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "-100%" }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.28,
              ease: EASE_OUT_EXPO,
            }}
            className="safe-bottom-pad relative z-10 flex h-dvh w-[min(86vw,22rem)] flex-col justify-between overflow-y-auto overscroll-contain border-r border-[var(--border-subtle)] bg-[var(--surface-page)] text-[var(--text-primary)] shadow-[20px_0_60px_rgba(13,59,52,0.18)]"
          >
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size={32} />
                  <div>
                    <h2
                      id="mobile-nav-title"
                      className="font-display text-base font-bold tracking-tight text-[var(--text-primary)]"
                    >
                      Danilore Store
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Tienda Online · Envíos a todo el Perú
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar menú"
                  className="inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Primary Navigation */}
              <nav aria-label="Menú principal" className="px-4 py-4">
                <p className="px-2 pb-2 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                  Explorar
                </p>
                <ul className="space-y-1.5">
                  {primaryLinks.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        aria-current={item.active ? "page" : undefined}
                        className={`flex min-h-12 items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
                          item.active
                            ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                            : "border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--text-primary)] hover:border-[var(--color-cta-primary)]"
                        }`}
                      >
                        <div>
                          <span className="block font-display text-sm font-semibold">
                            {item.label}
                          </span>
                          <span
                            className={`block text-xs ${
                              item.active
                                ? "text-[var(--color-cta-primary-ink)]/85"
                                : "text-[var(--text-secondary)]"
                            }`}
                          >
                            {item.hint}
                          </span>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Category Shortcuts */}
              {categories.length > 0 ? (
                <div className="border-t border-[var(--border-subtle)] px-4 py-4">
                  <p className="px-2 pb-2.5 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                    Categorías
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/catalogo?categoria=${cat.slug}`}
                        onClick={onClose}
                        className="inline-flex min-h-12 items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--color-cta-primary)]"
                      >
                        <span className="truncate">{cat.name}</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 shrink-0 text-[var(--text-accent-accessible)]"
                          aria-hidden="true"
                        />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer Support & Theme Switcher */}
            <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-tint)]/55 px-4 py-4">
              <div
                role="group"
                aria-label="Apariencia de color"
                className="mb-3.5 grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-1"
              >
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  aria-pressed={theme === "light"}
                  className={`inline-flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors ${
                    theme === "light"
                      ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Claro</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  aria-pressed={theme === "dark"}
                  className={`inline-flex min-h-12 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl text-xs font-semibold transition-colors ${
                    theme === "dark"
                      ? "bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Oscuro</span>
                </button>
              </div>

              <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-[var(--text-secondary)]">
                <Link
                  href="/cambios-y-devoluciones"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center hover:text-[var(--text-primary)]"
                >
                  Cambios (7 días)
                </Link>
                <Link
                  href="/preguntas-frecuentes"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center hover:text-[var(--text-primary)]"
                >
                  Preguntas frecuentes
                </Link>
              </div>

              <a
                href="https://wa.me/51936081881"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-whatsapp)] px-4 text-xs font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp · +51 936 081 881</span>
              </a>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
