export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen bg-[var(--surface-page)]">
      <section className="bg-[var(--surface-obsidian)] pt-24 pb-16 md:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="mb-8 flex items-center justify-between gap-4">
            <div className="h-5 w-60 rounded-full bg-white/10" />
            <div className="h-11 w-32 rounded-full bg-white/10" />
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10 lg:items-center lg:gap-12">
            <div className="md:col-span-6">
              <div className="aspect-square w-full rounded-3xl bg-white/8" />
              <div className="mx-10 mt-2 h-0.5 rounded-full bg-[var(--color-cta-primary)]/40" />
              <div className="mt-3 flex gap-2.5">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-14 w-14 shrink-0 rounded-xl bg-white/8 sm:h-16 sm:w-16"
                  />
                ))}
              </div>
            </div>

            <div className="space-y-5 md:col-span-6">
              <div className="h-4 w-44 rounded-full bg-white/10" />
              <div className="h-12 w-4/5 rounded-2xl bg-white/10" />
              <div className="h-4 w-1/2 rounded-full bg-white/8" />
              <div className="h-9 w-36 rounded-xl bg-white/10" />
              <div className="h-20 w-full rounded-2xl bg-white/6" />
              <div className="space-y-3 border-y border-white/10 py-4">
                <div className="h-4 w-full rounded-full bg-white/8" />
                <div className="h-4 w-full rounded-full bg-white/8" />
                <div className="h-4 w-3/4 rounded-full bg-white/8" />
              </div>
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="h-12 w-16 rounded-xl bg-white/10 lg:h-10"
                  />
                ))}
              </div>
              <div className="h-14 w-full rounded-full bg-[var(--color-cta-primary)]/40" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
