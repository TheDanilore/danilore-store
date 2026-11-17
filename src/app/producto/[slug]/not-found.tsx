import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

export default function ProductNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F3F1ED] text-[#141413]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center px-4 py-20 sm:px-8">
        <p className="text-xs font-semibold tracking-wider text-[#9A552C] uppercase">
          Pieza no disponible · 404
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Esta pieza ya no está en repisa.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#5C5852]">
          Es posible que el enlace esté incompleto o que la edición limitada se
          haya retirado del escaparate.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/#catalogo"
            className="inline-flex min-h-11 items-center rounded-full bg-[#141413] px-6 text-xs font-semibold text-[#F3F1ED]"
          >
            Explorar catálogo
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full border border-[#141413]/20 px-6 text-xs font-semibold text-[#141413]"
          >
            Ir a vitrinas
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
