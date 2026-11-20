import Link from "next/link";

export function SiteFooter() {
  return (
    <footer
      data-surface="obsidian"
      className="border-t border-white/10 bg-[#111113] pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-xs text-[#B8B3AA]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center font-display text-sm font-semibold text-[#F5F3EE] hover:opacity-80"
          >
            Danilore Store · Lima, Perú
          </Link>
          <p className="text-[#B8B3AA]">
            Moda · Calzado · Accesorios · Objetos · S/ PEN
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-[#E3A77D]">
            <span>WhatsApp / Pedidos:</span>
            <a
              href="https://wa.me/51936081881"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[#F5F3EE]"
            >
              +51 936 081 881
            </a>
          </p>
        </div>

        <nav
          aria-label="Enlaces de soporte y tienda"
          className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[#D4CFC6]"
        >
          <Link href="/lookbook" className="inline-flex min-h-11 items-center hover:text-[#F5F3EE]">
            Lookbook
          </Link>
          <Link href="/vitrina" className="inline-flex min-h-11 items-center hover:text-[#F5F3EE]">
            Vitrina
          </Link>
          <Link href="/#catalogo" className="inline-flex min-h-11 items-center hover:text-[#F5F3EE]">
            Catálogo
          </Link>
          <Link href="/cambios-y-devoluciones" className="inline-flex min-h-11 items-center hover:text-[#F5F3EE]">
            Cambios y devoluciones
          </Link>
          <Link href="/preguntas-frecuentes" className="inline-flex min-h-11 items-center hover:text-[#F5F3EE]">
            Preguntas frecuentes
          </Link>
        </nav>
      </div>
    </footer>
  );
}
