import { ProductCardSkeleton } from "@/components/ui/ProductCardSkeleton";

export default function CatalogLoading() {
  return (
    <div className="min-h-screen bg-[var(--surface-page)]">
      {/* Header band skeleton */}
      <div className="bg-[var(--surface-obsidian)] pt-24 pb-12 md:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mb-4 h-4 w-36 rounded-full bg-white/10" />
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <div className="h-12 w-64 rounded-2xl bg-white/10" />
              <div className="h-4 w-80 rounded-full bg-white/8" />
            </div>
            <div className="h-12 w-full rounded-full bg-white/8 md:w-72" />
          </div>
        </div>
      </div>

      {/* Split sidebar + 3-col grid skeleton */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-8 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="h-80 rounded-2xl bg-[var(--surface-card)]" />
        </div>
        <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:col-span-9">
          {[0, 1, 2, 3, 4, 5].map((slot) => (
            <ProductCardSkeleton key={slot} />
          ))}
        </div>
      </div>
    </div>
  );
}
