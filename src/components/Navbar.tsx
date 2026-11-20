"use client";

import { Menu, Search, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lazy, Suspense, useEffect, useState } from "react";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useCart } from "@/context/cart-context";
import { useHotkeys } from "@/hooks/use-hotkeys";

const NavDrawer = lazy(() =>
  import("@/components/NavDrawer").then((mod) => ({
    default: mod.NavDrawer,
  }))
);

const SearchOverlay = lazy(() =>
  import("@/components/SearchOverlay").then((mod) => ({
    default: mod.SearchOverlay,
  }))
);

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
  const { totalCount, openDrawer, toggleDrawer, isDrawerOpen } = useCart();

  const [localQuery, setLocalQuery] = useState("");
  const [localSearchOpen, setLocalSearchOpen] = useState(false);
  const [hasOpenedSearch, setHasOpenedSearch] = useState(() =>
    Boolean(isSearchOpen)
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasOpenedMenu, setHasOpenedMenu] = useState(false);
  const [headerTone, setHeaderTone] = useState<"top" | "dark" | "light">("top");

  const effectiveQuery = searchQuery ?? localQuery;
  const effectiveSearchOpen = isSearchOpen ?? localSearchOpen;

  useEffect(() => {
    const updateTone = () => {
      if (window.scrollY <= 20) {
        setHeaderTone("top");
        return;
      }
      const probeY = window.innerWidth >= 768 ? 40 : 48;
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

  const setSearchOpen = (next: boolean) => {
    if (next) setHasOpenedSearch(true);
    if (onToggleSearch) {
      onToggleSearch(next);
    } else {
      setLocalSearchOpen(next);
    }
  };

  const openMenu = () => {
    setHasOpenedMenu(true);
    setIsMenuOpen(true);
  };

  const handleSearchChange = (value: string) => {
    if (onChangeSearch) {
      onChangeSearch(value);
    } else {
      setLocalQuery(value);
    }
  };

  // Silent keyboard shortcuts (never rendered visibly on buttons/inputs)
  useHotkeys([
    {
      key: "/",
      enabled: !isDrawerOpen && !isMenuOpen,
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        setSearchOpen(true);
      },
    },
    {
      key: "b",
      enabled: !isMenuOpen && !effectiveSearchOpen,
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
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b px-4 pt-3 pb-3 transition-colors duration-200 sm:px-8 sm:pt-4 ${
          headerTone === "light"
            ? "border-[var(--border-subtle)] bg-[var(--surface-pill-light)] backdrop-blur-md"
            : headerTone === "dark"
              ? "border-[var(--border-on-dark)] bg-[var(--surface-pill-dark)] backdrop-blur-md"
              : "pointer-events-none border-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3">
          {/* Left: Mobile Menu Drawer Trigger + Brand + Desktop Nav */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={openMenu}
              aria-label="Abrir menú de navegación"
              aria-expanded={isMenuOpen}
              className="studio-pill inline-flex h-12 w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/12 text-[var(--text-on-dark)] shadow-[0_12px_28px_rgba(0,0,0,0.2)] transition-transform duration-150 active:scale-95 md:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <nav
              aria-label="Navegación principal"
              className="studio-pill flex items-center gap-3 rounded-full border border-white/12 px-4 py-2 text-[var(--text-on-dark)] shadow-[0_12px_32px_rgba(0,0,0,0.22)] sm:gap-5 sm:px-5 sm:py-2.5 md:gap-7"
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
          </div>

          {/* Right: Search Overlay Trigger + Bag Button */}
          <div className="pointer-events-auto flex items-center gap-2">
            <ShortcutTooltip label="Buscar productos" shortcut="/">
              <motion.button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Buscar productos"
                aria-expanded={effectiveSearchOpen}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="studio-pill inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-white/12 text-[var(--text-on-dark)] shadow-[0_12px_28px_rgba(0,0,0,0.2)] transition-transform duration-200 hover:scale-[1.04]"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </ShortcutTooltip>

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
      </header>

      {hasOpenedMenu ? (
        <Suspense fallback={null}>
          <NavDrawer
            isOpen={isMenuOpen}
            onClose={() => setIsMenuOpen(false)}
            onJumpToCatalog={onJumpToCatalog}
          />
        </Suspense>
      ) : null}

      {hasOpenedSearch ? (
        <Suspense fallback={null}>
          <SearchOverlay
            isOpen={effectiveSearchOpen}
            onClose={() => setSearchOpen(false)}
            query={effectiveQuery}
            onChangeQuery={handleSearchChange}
            onJumpToCatalog={onJumpToCatalog}
          />
        </Suspense>
      ) : null}
    </>
  );
}
