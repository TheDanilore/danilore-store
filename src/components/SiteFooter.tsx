import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      data-surface="obsidian"
      className="safe-bottom-pad border-t border-[var(--border-on-dark)] bg-[var(--surface-obsidian)] pt-10 pb-10 text-xs text-[var(--text-muted-on-dark)]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-display text-sm font-semibold text-[var(--text-on-dark)] hover:opacity-80"
          >
            Danilore Store · Lima, Perú
          </Link>
          <p className="text-[var(--text-muted-on-dark)]">
            Moda · Calzado · Accesorios · Objetos · S/ PEN
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-[var(--text-accent-on-dark)]">
            <span>WhatsApp / Pedidos:</span>
            <a
              href="https://wa.me/51936081881"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[var(--text-on-dark)]"
            >
              +51 936 081 881
            </a>
          </p>
        </div>

        <nav
          aria-label="Enlaces de soporte y tienda"
          className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[var(--text-secondary-on-dark)]"
        >
          <Link
            href="/lookbook"
            className="inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)]"
          >
            Lookbook
          </Link>
          <Link
            href="/vitrina"
            className="inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)]"
          >
            Vitrina
          </Link>
          <Link
            href="/#catalogo"
            className="inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)]"
          >
            Catálogo
          </Link>
          <Link
            href="/cambios-y-devoluciones"
            className="inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)]"
          >
            Cambios y devoluciones
          </Link>
          <Link
            href="/preguntas-frecuentes"
            className="inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)]"
          >
            Preguntas frecuentes
          </Link>
        </nav>
      </div>
    </footer>
  );
}
