"use client";

import { Menu, Moon, Search, ShoppingBag, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lazy, Suspense, useEffect, useState } from "react";
import { ShortcutTooltip } from "@/components/ui/ShortcutTooltip";
import { useCart } from "@/context/cart-context";
import { useTheme } from "@/context/theme-context";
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
  const { theme, toggleTheme } = useTheme();

  const [localQuery, setLocalQuery] = useState("");
  const [localSearchOpen, setLocalSearchOpen] = useState(false);
  const [hasOpenedSearch, setHasOpenedSearch] = useState(() =>
    Boolean(isSearchOpen)
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hasOpenedMenu, setHasOpenedMenu] = useState(false);
  const [scrollState, setScrollState] = useState<{
    scrolled: boolean;
    tone: "dark" | "light";
  } | null>(null);

  const effectiveQuery = searchQuery ?? localQuery;
  const effectiveSearchOpen = isSearchOpen ?? localSearchOpen;

  useEffect(() => {
    let rafId: number | null = null;

    const computeHeaderState = () => {
      rafId = null;
      const scrolled = window.scrollY > 20;
      const probeY = window.innerWidth >= 768 ? 40 : 48;
      const darkSurfaces = document.querySelectorAll<HTMLElement>(
        '[data-surface="obsidian"]'
      );
      let isDarkUnder = false;
      for (const el of darkSurfaces) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          isDarkUnder = true;
          break;
        }
      }
      const nextTone = isDarkUnder ? "dark" : "light";
      setScrollState((prev) =>
        prev && prev.scrolled === scrolled && prev.tone === nextTone
          ? prev
          : { scrolled, tone: nextTone }
      );
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(computeHeaderState);
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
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
    {
      key: "t",
      handler: () => {
        if (document.querySelector('[role="dialog"]')) return;
        toggleTheme();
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

  const defaultTone: "dark" | "light" =
    pathname === "/lookbook" ? "light" : "dark";
  const isScrolled = scrollState?.scrolled ?? false;
  const activeTone = scrollState?.tone ?? defaultTone;
  const isLight = activeTone === "light";

  const surfaceClass = isLight
    ? "studio-bar-light border-[var(--border-subtle)] text-[var(--text-primary)]"
    : "studio-bar-dark border-[var(--border-on-dark)] text-[var(--text-on-dark)]";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
          isScrolled
            ? `border-b px-4 py-2 sm:px-8 ${surfaceClass}`
            : "pointer-events-none px-3 pt-3 sm:px-6 sm:pt-4"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between gap-2 transition-all duration-200 ${
            isScrolled
              ? ""
              : `pointer-events-auto rounded-full border px-1.5 py-1.5 shadow-[0_14px_36px_rgba(0,0,0,0.18)] sm:px-2.5 ${surfaceClass}`
          }`}
        >
          {/* Left Cluster: Mobile Menu + Brand + Desktop Nav */}
          <div className="flex min-w-0 items-center gap-1 sm:gap-3 md:gap-6">
            <button
              type="button"
              onClick={openMenu}
              aria-label="Abrir menú de navegación"
              aria-expanded={isMenuOpen}
              className="inline-flex h-12 w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full transition-colors hover:bg-current/10 md:hidden lg:h-11 lg:w-11"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              href="/"
              className="truncate px-1 font-display text-sm font-bold tracking-tight transition-opacity hover:opacity-85 sm:px-2 sm:text-lg"
            >
              Danilore Store
            </Link>

            <nav
              aria-label="Navegación principal"
              className="hidden items-center gap-5 pl-2 text-sm md:flex"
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
                  className={`transition-colors duration-200 ${
                    item.active
                      ? isLight
                        ? "font-semibold text-[var(--text-accent-accessible)]"
                        : "font-semibold text-[var(--text-accent-on-dark)]"
                      : isLight
                        ? "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        : "text-[var(--text-muted-on-dark)] hover:text-[var(--text-on-dark)]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Cluster: Search + Theme Toggle (sm+) + Bag */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ShortcutTooltip label="Buscar productos" shortcut="/">
              <motion.button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Buscar productos"
                aria-expanded={effectiveSearchOpen}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className={`inline-flex h-12 w-12 cursor-pointer touch-manipulation items-center justify-center rounded-full transition-colors lg:h-11 lg:w-auto lg:gap-2 lg:border lg:px-4 ${
                  isLight
                    ? "hover:bg-current/10 lg:border-[var(--border-subtle)] lg:bg-current/[0.04]"
                    : "hover:bg-white/10 lg:border-white/15 lg:bg-white/[0.05]"
                }`}
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden text-xs font-medium opacity-80 lg:inline">
                  Buscar...
                </span>
              </motion.button>
            </ShortcutTooltip>

            <ShortcutTooltip
              label={
                theme === "dark"
                  ? "Cambiar a modo claro"
                  : "Cambiar a modo oscuro"
              }
              shortcut="T"
            >
              <motion.button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? "Cambiar a modo claro"
                    : "Cambiar a modo oscuro"
                }
                aria-pressed={theme === "dark"}
                whileTap={{ scale: 0.94 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className={`hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors sm:inline-flex ${
                  isLight ? "hover:bg-current/10" : "hover:bg-white/10"
                }`}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </motion.button>
            </ShortcutTooltip>

            <ShortcutTooltip label="Abrir bolsa" shortcut="B">
              <motion.button
                type="button"
                onClick={openDrawer}
                aria-label={`Abrir bolsa de compras (${countLabel})`}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className={`inline-flex h-12 cursor-pointer touch-manipulation items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-transform duration-200 hover:scale-[1.02] sm:px-4 sm:text-sm lg:h-11 ${
                  isLight
                    ? "bg-[var(--color-cta-dark)] text-[var(--color-cta-dark-ink)]"
                    : "bg-[var(--text-on-dark)] text-[var(--surface-obsidian)]"
                }`}
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden min-[360px]:inline">Bolsa</span>
                <span className="relative inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-cta-primary)] px-1.5 text-xs font-bold text-[var(--color-cta-primary-ink)] tabular-nums">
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
