"use client";

import { Menu, MessageCircle, Moon, Search, ShoppingBag, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { lazy, Suspense, useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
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

function DesktopNavLinks({
  pathname,
  isLight,
  ofertaParam,
}: {
  pathname: string;
  isLight: boolean;
  ofertaParam: string | null;
}) {
  const isOffersActive = pathname === "/catalogo" && ofertaParam === "1";
  const isCatalogActive = pathname === "/catalogo" && !isOffersActive;

  const navItems = [
    {
      href: "/",
      label: "Inicio",
      active: pathname === "/",
    },
    {
      href: "/catalogo",
      label: "Catálogo",
      active: isCatalogActive,
    },
    {
      href: "/catalogo?oferta=1",
      label: "Ofertas",
      active: isOffersActive,
    },
    {
      href: "/#combos",
      label: "Combos",
      active: false,
    },
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="hidden items-center gap-1 pl-1 text-sm md:flex"
    >
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={`inline-flex min-h-10 items-center rounded-full px-3.5 font-medium whitespace-nowrap transition-colors duration-200 ${
            item.active
              ? "bg-[var(--color-cta-primary)] font-semibold text-[var(--color-cta-primary-ink)]"
              : isLight
                ? "text-[var(--text-secondary)] hover:bg-[var(--surface-tint)] hover:text-[var(--text-primary)]"
                : "text-[var(--text-muted-on-dark)] hover:bg-white/10 hover:text-[var(--text-on-dark)]"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function DesktopNavLinksWithParams({
  pathname,
  isLight,
}: {
  pathname: string;
  isLight: boolean;
}) {
  const searchParams = useSearchParams();
  return (
    <DesktopNavLinks
      pathname={pathname}
      isLight={isLight}
      ofertaParam={searchParams.get("oferta")}
    />
  );
}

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
      const scrolled = window.scrollY > 24;
      const probeY = window.innerWidth >= 768 ? 44 : 40;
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

  // Silent keyboard shortcuts (revealed exclusively in ShortcutTooltip on hover/focus)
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

  const countLabel =
    totalCount === 1 ? "1 producto" : `${totalCount} productos`;

  const isScrolled = scrollState?.scrolled ?? false;
  const activeTone = scrollState?.tone ?? "light";
  const isLight = activeTone === "light";

  const surfaceClass = isLight
    ? `studio-bar-light ${
        isScrolled
          ? "border-[var(--border-strong)]/60"
          : "border-[var(--border-subtle)]"
      } text-[var(--text-primary)]`
    : "studio-bar-dark border-[var(--border-on-dark)] text-[var(--text-on-dark)]";

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
        <div
          data-surface={isLight ? undefined : "obsidian"}
          className={`pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full border px-2 py-1.5 transition-[background-color,border-color,box-shadow] duration-200 sm:px-3 ${surfaceClass} ${
            isScrolled
              ? "shadow-[0_14px_34px_rgba(13,59,52,0.16)]"
              : "shadow-[0_10px_28px_rgba(13,59,52,0.09)]"
          }`}
        >
          {/* Left Cluster: Mobile Menu + Brand + Desktop Nav */}
          <div className="flex min-w-0 items-center gap-1 sm:gap-3 md:gap-4">
            <button
              type="button"
              onClick={openMenu}
              aria-label="Abrir menú de navegación"
              aria-expanded={isMenuOpen}
              className="inline-flex h-12 w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full transition-colors hover:bg-[var(--surface-tint)] md:hidden lg:h-11 lg:w-11"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>

            <Link
              href="/"
              className="inline-flex min-w-0 items-center gap-2 rounded-full px-1 py-0.5 font-display text-sm font-bold tracking-tight transition-opacity hover:opacity-85 sm:px-1.5 sm:text-lg"
            >
              <BrandLogo size={32} />
              <span className="truncate">Danilore Store</span>
            </Link>

            <Suspense
              fallback={
                <DesktopNavLinks
                  pathname={pathname}
                  isLight={isLight}
                  ofertaParam={null}
                />
              }
            >
              <DesktopNavLinksWithParams pathname={pathname} isLight={isLight} />
            </Suspense>
          </div>

          {/* Right Cluster: Search + Theme Toggle (sm+) + WhatsApp (md+) + Bag */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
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
                    ? "hover:bg-[var(--surface-tint)] lg:border-[var(--border-subtle)] lg:bg-[var(--surface-tint)]/75"
                    : "hover:bg-white/10 lg:border-white/20 lg:bg-white/[0.06]"
                }`}
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden text-xs font-medium opacity-85 lg:inline">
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
                  isLight ? "hover:bg-[var(--surface-tint)]" : "hover:bg-white/10"
                }`}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </motion.button>
            </ShortcutTooltip>

            <ShortcutTooltip label="Consultar por WhatsApp">
              <a
                href="https://wa.me/51936081881"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Consultar por WhatsApp"
                className={`hidden h-11 w-11 items-center justify-center rounded-full transition-colors md:inline-flex ${
                  isLight
                    ? "text-[var(--text-whatsapp-accessible)] hover:bg-[var(--surface-tint)]"
                    : "text-[var(--text-on-dark)] hover:bg-white/10"
                }`}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
            </ShortcutTooltip>

            <ShortcutTooltip label="Abrir bolsa" shortcut="B">
              <motion.button
                type="button"
                onClick={openDrawer}
                aria-label={`Abrir bolsa de compras (${countLabel})`}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                className="inline-flex h-12 min-w-12 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-[var(--color-cta-primary)] px-2.5 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors duration-200 hover:bg-[var(--color-cta-primary-hover)] sm:gap-2 sm:px-4 sm:text-sm lg:h-11"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Bolsa</span>
                <span className="relative inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--surface-badge-count)] px-1.5 text-xs font-bold text-[var(--color-cta-primary-ink)] tabular-nums">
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
