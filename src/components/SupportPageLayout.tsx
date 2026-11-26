import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";

interface SupportSummaryItem {
  label: string;
  value: string;
}

interface SupportPageLayoutProps {
  breadcrumbLabel: string;
  title: string;
  subtitle: string;
  summaryHeading: string;
  summaryItems: SupportSummaryItem[];
  whatsappMessage: string;
  secondaryHref: string;
  secondaryLabel: string;
  children: ReactNode;
}

/**
 * Unified max-w-7xl Read-mode layout for policy and support pages,
 * aligning hero headlines and reading columns with the storefront axis.
 */
export function SupportPageLayout({
  breadcrumbLabel,
  title,
  subtitle,
  summaryHeading,
  summaryItems,
  whatsappMessage,
  secondaryHref,
  secondaryLabel,
  children,
}: SupportPageLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[var(--surface-page)] text-[var(--text-primary)]">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-[var(--border-subtle)] bg-[var(--surface-tint)] pt-22 pb-8 text-[var(--text-primary)] sm:pb-10 md:pt-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-8">
            <nav
              aria-label="Ruta de navegación"
              className="mb-3 flex items-center gap-2 text-xs text-[var(--text-muted)]"
            >
              <Link
                href="/"
                className="inline-flex min-h-11 items-center gap-1.5 text-[var(--text-primary)] hover:text-[var(--text-accent)]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inicio</span>
              </Link>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-[var(--text-accent)]">
                {breadcrumbLabel}
              </span>
            </nav>

            <h1 className="max-w-3xl font-display text-3xl leading-[0.96] font-bold tracking-[-0.04em] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {subtitle}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Summary & Direct Support Channel */}
            <aside className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)]/70 p-6 lg:sticky lg:top-24 lg:col-span-4">
              <h2 className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
                {summaryHeading}
              </h2>

              <dl className="mt-4 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] text-xs">
                {summaryItems.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-4 py-3"
                  >
                    <dt className="text-[var(--text-secondary)]">{item.label}</dt>
                    <dd className="text-right font-semibold text-[var(--text-primary)] tabular-nums">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={`https://wa.me/51936081881?text=${encodeURIComponent(
                    whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-whatsapp)] px-5 text-xs font-semibold text-[var(--color-whatsapp-ink)] transition-colors hover:bg-[var(--color-whatsapp-hover)] lg:min-h-11"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Consultar por WhatsApp</span>
                </a>

                <Link
                  href="/catalogo"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--color-cta-primary)] px-5 text-xs font-semibold text-[var(--color-cta-primary-ink)] transition-colors hover:bg-[var(--color-cta-primary-hover)] lg:min-h-11"
                >
                  Explorar catálogo
                </Link>

                <Link
                  href={secondaryHref}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[var(--border-strong)] px-5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-current/8 lg:min-h-11"
                >
                  {secondaryLabel}
                </Link>
              </div>
            </aside>

            {/* Right Editorial Reading Column (~65ch measure) */}
            <div className="max-w-2xl lg:col-span-8">{children}</div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
