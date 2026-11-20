"use client";

import { Search, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/cart-context";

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
  const { totalCount, openDrawer } = useCart();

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
    if (window.innerWidth >= 640) {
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
          ? "border-[#141413]/10 bg-[#F3F1ED]/92 backdrop-blur-md"
          : headerTone === "dark"
            ? "border-white/10 bg-[#111113]/88 backdrop-blur-md"
            : "pointer-events-none border-transparent"
      }`}
    >
      <div className="relative mx-auto flex max-w-7xl flex-col gap-2">
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <nav
            aria-label="Navegación principal"
            className="studio-pill pointer-events-auto flex items-center gap-3 rounded-full border border-white/12 px-3.5 py-2 text-[#F5F3EE] shadow-[0_12px_32px_rgba(0,0,0,0.22)] sm:gap-5 sm:px-5 sm:py-2.5 md:gap-7"
          >
            <Link
              href="/"
              className="whitespace-nowrap shrink-0 font-display text-sm font-bold tracking-tight text-[#F5F3EE] sm:text-lg"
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
                      ? "font-semibold text-[#E3A77D]"
                      : "text-[#C7C2B9] hover:text-[#F5F3EE]"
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
                    className="studio-light-pill flex items-center gap-2 rounded-full border border-[#141413]/15 py-1 pr-1.5 pl-3.5 text-[#141413] shadow-[0_12px_28px_rgba(0,0,0,0.16)] focus-within:outline-2 focus-within:outline-[#C87A4B] focus-within:outline-offset-2"
                  >
                    <Search className="h-4 w-4 shrink-0 text-[#5C5852]" aria-hidden="true" />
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
                      className="w-52 bg-transparent text-sm font-medium text-[#141413] placeholder:text-[#5C5852] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={closeSearch}
                      aria-label="Cerrar búsqueda"
                      className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#5C5852] transition-colors before:absolute before:-inset-1 before:content-[''] hover:bg-[#141413]/8 hover:text-[#141413]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </motion.form>
                ) : (
                  <motion.button
                    key="desktop-search-trigger"
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Buscar productos"
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                    className="studio-pill inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/12 text-[#F5F3EE] shadow-[0_12px_28px_rgba(0,0,0,0.2)] transition-transform duration-200 hover:scale-[1.04]"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Search Toggle */}
            <motion.button
              type="button"
              onClick={() => (effectiveOpen ? closeSearch() : setOpen(true))}
              aria-label={effectiveOpen ? "Cerrar búsqueda" : "Buscar productos"}
              aria-expanded={effectiveOpen}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className="studio-pill inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/12 text-[#F5F3EE] shadow-[0_12px_28px_rgba(0,0,0,0.2)] md:hidden"
            >
              {effectiveOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
            </motion.button>

            {/* Bag Button */}
            <motion.button
              type="button"
              onClick={openDrawer}
              aria-label={`Abrir bolsa de compras (${countLabel})`}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#141413]/15 bg-[#F5F3EE] px-3.5 text-sm font-semibold text-[#141413] shadow-[0_12px_28px_rgba(0,0,0,0.18)] transition-transform duration-200 hover:scale-[1.02] sm:gap-2.5 sm:px-5"
            >
              <ShoppingBag className="h-4 w-4 shrink-0 text-[#141413]" aria-hidden="true" />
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
          </div>
        </div>

        {/* Compact Mobile Mode Bar (visible < md so Lookbook & Vitrina are always 1 tap away) */}
        <nav
          aria-label="Modos de exhibición móvil"
          className="pointer-events-auto flex max-w-full flex-nowrap items-center gap-1.5 overflow-x-auto overflow-y-hidden self-start py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:hidden"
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
              className={`relative inline-flex min-h-9 shrink-0 items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors before:absolute before:-inset-y-1 before:inset-x-0 before:content-[''] ${
                item.active
                  ? "border-[#C87A4B] bg-[#C87A4B] text-[#111113]"
                  : "studio-pill border-white/12 text-[#F5F3EE]"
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
              className="studio-light-pill pointer-events-auto absolute top-full right-0 left-0 mt-2 flex items-center gap-2.5 rounded-full border border-[#141413]/15 py-1.5 pr-1.5 pl-4 text-[#141413] shadow-[0_14px_32px_rgba(0,0,0,0.22)] focus-within:outline-2 focus-within:outline-[#C87A4B] focus-within:outline-offset-2 md:hidden"
            >
              <Search className="h-4 w-4 shrink-0 text-[#5C5852]" aria-hidden="true" />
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
                className="w-full bg-transparent text-base font-medium text-[#141413] placeholder:text-[#5C5852] focus:outline-none sm:text-sm"
              />
              {effectiveQuery ? (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  aria-label="Limpiar búsqueda"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#5C5852]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </motion.form>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
