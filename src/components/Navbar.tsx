"use client";

import { Search, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";

interface NavbarProps {
  searchQuery?: string;
  onChangeSearch?: (value: string) => void;
  onJumpToCatalog?: () => void;
  isSearchOpen?: boolean;
  onToggleSearch?: (open: boolean) => void;
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function Navbar({
  searchQuery,
  onChangeSearch,
  onJumpToCatalog,
  isSearchOpen,
  onToggleSearch,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openDrawer, toggleDrawer, isDrawerOpen } = useCart();

  const [localQuery, setLocalQuery] = useState("");
  const [localSearchOpen, setLocalSearchOpen] = useState(false);
  const [headerTone, setHeaderTone] = useState<"top" | "dark" | "light">("top");

  const effectiveQuery = searchQuery ?? localQuery;
  const effectiveOpen = isSearchOpen ?? localSearchOpen;

  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateTone = () => {
      if (window.scrollY <= 20) {
        setHeaderTone("top");
        return;
      }
      const probeY = window.innerWidth >= 768 ? 40 : 64;
      const darkSurfaces = document.querySelectorAll<HTMLElement>(
        '[data-surface="obsidian"]'
      );
      for (const el of darkSurfaces) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          setHeaderTone("dark");
          return;
        }
      }
      setHeaderTone("light");
    };
    updateTone();
    window.addEventListener("scroll", updateTone, { passive: true });
    window.addEventListener("resize", updateTone, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateTone);
      window.removeEventListener("resize", updateTone);
    };
  }, [pathname]);

  useEffect(() => {
    if (!effectiveOpen) return;
    if (window.innerWidth >= 768) {
      desktopInputRef.current?.focus();
    } else {
      mobileInputRef.current?.focus();
    }
  }, [effectiveOpen]);

  const setOpen = (next: boolean) => {
    if (onToggleSearch) {
      onToggleSearch(next);
    } else {
      setLocalSearchOpen(next);
    }
  };

  const handleSearchChange = (value: string) => {
    if (onChangeSearch) {
      onChangeSearch(value);
    } else {
      setLocalQuery(value);
    }
  };

  const handleSearchSubmit = () => {
    if (onJumpToCatalog) {
      onJumpToCatalog();
      return;
    }
    const q = effectiveQuery.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}#catalogo` : "/#catalogo");
    setOpen(false);
  };

  const closeSearch = () => {
    if (onChangeSearch) {
      onChangeSearch("");
    } else {
      setLocalQuery("");
    }
    setOpen(false);
  };

  // Silent keyboard shortcuts (never rendered visibly on buttons/inputs; revealed only in hover tooltips)
  useHotkeys([
    {
      key: "/",
      enabled: !isDrawerOpen,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        setOpen(true);
        window.setTimeout(() => {
          if (window.innerWidth >= 768) {
            desktopInputRef.current?.focus();
          } else {
            mobileInputRef.current?.focus();
          }
        }, 30);
      },
    },
    {
      key: "b",
      handler: () => {
        if (document.querySelector('[role="dialog"]') && !isDrawerOpen) return;
        toggleDrawer();
      },
    },
  ]);

  const countLabel = totalCount === 1 ? "1 producto" : `${totalCount} productos`;

  const navItems = [
    {
      href: "/",
      label: "Inicio",
      active: pathname === "/",
    },
    {
      href: "/lookbook",
      label: "Lookbook",
      active: pathname === "/lookbook",
    },
    {
      href: "/vitrina",
      label: "Vitrina",
      active: pathname === "/vitrina",
    },
    {
      href: "/#catalogo",
      label: "Catálogo",
      active: false,
    },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b px-4 pt-3.5 pb-3 transition-colors duration-200 sm:px-8 sm:pt-4 ${
        headerTone === "light"
          ? "border-[var(--border-subtle)] bg-[var(--surface-pill-light)] backdrop-blur-md"
          : headerTone === "dark"
            ? "border-[var(--border-on-dark)] bg-[var(--surface-pill-dark)] backdrop-blur-md"
            : "pointer-events-none border-transparent"
      }`}
    >
      <div className="relative mx-auto flex max-w-7xl flex-col gap-2">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <nav
            aria-label="Navegación principal"
            className="studio-pill pointer-events-auto flex items-center gap-3 rounded-full border border-white/12 px-4 py-2 text-[var(--text-on-dark)] shadow-[0_12px_32px_rgba(0,0,0,0.22)] sm:gap-5 sm:px-5 sm:py-2.5 md:gap-7"
          >
            <Link
              href="/"
              className="shrink-0 whitespace-nowrap font-display text-sm font-bold tracking-tight text-[var(--text-on-dark)] sm:text-lg"
            >
              Danilore Store
            </Link>

            <div className="hidden items-center gap-5 text-sm md:flex">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    if (item.href === "/#catalogo" && onJumpToCatalog) {
                      e.preventDefault();
                      onJumpToCatalog();
                    }
                  }}
                  aria-current={item.active ? "page" : undefined}
                  className={`transition-opacity duration-200 ${
                    item.active
                      ? "font-semibold text-[var(--text-accent-on-dark)]"
                      : "text-[#C7C2B9] hover:text-[var(--text-on-dark)]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>

          <div className="pointer-events-auto flex items-center gap-2">
            {/* Desktop Inline Search Pill */}
            <div className="hidden md:block">
              <AnimatePresence initial={false} mode="wait">
                {effectiveOpen ? (
                  <motion.form
                    key="desktop-search-input"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSearchSubmit();
                    }}
                    initial={{ opacity: 0, scale: 0.94, x: 10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.94, x: 10 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="studio-light-pill flex items-center gap-2 rounded-full border border-[var(--border-subtle)] py-1 pr-1.5 pl-3.5 text-[var(--text-primary)] shadow-[0_12px_28px_rgba(0,0,0,0.16)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--color-cta-primary)]"
                  >
                    <Search
                      className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                      aria-hidden="true"
                    />
                    <input
                      ref={desktopInputRef}
                      type="search"
                      value={effectiveQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") closeSearch();
                      }}
                      placeholder="Buscar pieza o material..."
                      aria-label="Buscar productos en Danilore Store"
                      className="w-52 bg-transparent text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
                    />
                    <ShortcutTooltip label="Cerrar búsqueda" shortcut="Esc">
                      <button
                        type="button"
                        onClick={closeSearch}
                        aria-label="Cerrar búsqueda"
                        className="relative inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-black/8 hover:text-[var(--text-primary)]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </ShortcutTooltip>
                  </motion.form>
                ) : (
                  <ShortcutTooltip label="Buscar productos" shortcut="/">
                    <motion.button
                      key="desktop-search-trigger"
                      type="button"
                      onClick={() => setOpen(true)}
                      aria-label="Buscar productos"
                      whileTap={{ scale: 0.95 }}
                      transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                      className="studio-pill inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/12 text-[var(--text-on-dark)] shadow-[0_12px_28px_rgba(0,0,0,0.2)] transition-transform duration-200 hover:scale-[1.04]"
                    >
                      <Search className="h-4 w-4" aria-hidden="true" />
                    </motion.button>
                  </ShortcutTooltip>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Search Toggle (48x48px target) */}
            <motion.button
              type="button"
              onClick={() => (effectiveOpen ? closeSearch() : setOpen(true))}
              aria-label={effectiveOpen ? "Cerrar búsqueda" : "Buscar productos"}
              aria-expanded={effectiveOpen}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className="studio-pill inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/12 text-[var(--text-on-dark)] shadow-[0_12px_28px_rgba(0,0,0,0.2)] md:hidden"
            >
              {effectiveOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </motion.button>

            {/* Bag Button (48px min height) */}
            <ShortcutTooltip label="Abrir bolsa" shortcut="B">
              <motion.button
                type="button"
                onClick={openDrawer}
                aria-label={`Abrir bolsa de compras (${countLabel})`}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--text-on-dark)] px-4 text-sm font-semibold text-[#141413] shadow-[0_12px_28px_rgba(0,0,0,0.18)] transition-transform duration-200 hover:scale-[1.02] sm:gap-2.5 sm:px-5"
              >
                <ShoppingBag
                  className="h-4 w-4 shrink-0 text-[#141413]"
                  aria-hidden="true"
                />
                <span>Bolsa</span>
                <span className="relative inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#141413] px-1.5 text-xs font-semibold text-[#F5F3EE] tabular-nums">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={totalCount}
                      initial={{ opacity: 0, y: -6, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.8 }}
                      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                      className="inline-block"
                    >
                      {totalCount}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </motion.button>
            </ShortcutTooltip>
          </div>
        </div>

        {/* Compact Mobile Mode Bar */}
        <nav
          aria-label="Modos de exhibición móvil"
          className="pointer-events-auto flex max-w-full flex-nowrap items-center gap-1.5 self-start overflow-x-auto overflow-y-hidden py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => {
                if (item.href === "/#catalogo" && onJumpToCatalog) {
                  e.preventDefault();
                  onJumpToCatalog();
                }
              }}
              aria-current={item.active ? "page" : undefined}
              className={`relative inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] ${
                item.active
                  ? "border-[var(--color-cta-primary)] bg-[var(--color-cta-primary)] text-[var(--color-cta-primary-ink)]"
                  : "studio-pill border-white/12 text-[var(--text-on-dark)]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Dedicated Mobile Search Row (< md, positioned absolutely so flow height never jumps) */}
        <AnimatePresence>
          {effectiveOpen ? (
            <motion.form
              key="mobile-search-row"
              onSubmit={(e) => {
                e.preventDefault();
                handleSearchSubmit();
                mobileInputRef.current?.blur();
              }}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
              className="studio-light-pill pointer-events-auto absolute top-full right-0 left-0 mt-2 flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] py-1 pr-1.5 pl-4 text-[var(--text-primary)] shadow-[0_14px_32px_rgba(0,0,0,0.22)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--color-cta-primary)] md:hidden"
            >
              <Search
                className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <input
                ref={mobileInputRef}
                type="search"
                value={effectiveQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") closeSearch();
                }}
                placeholder="Buscar pieza o material..."
                aria-label="Buscar productos en Danilore Store"
                className="w-full bg-transparent text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none sm:text-sm"
              />
              {effectiveQuery ? (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Limpiar búsqueda"
                  className="inline-flex h-12 w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-[var(--text-secondary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </motion.form>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
