export default function VitrinaLoading() {
  return (
    <div
      data-surface="obsidian"
      className="min-h-dvh bg-[var(--surface-obsidian)] pt-24 pb-16 text-[var(--text-on-dark)] md:pt-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 border-b border-[var(--border-on-dark)] pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="skeleton-shimmer-dark h-9 w-56 rounded-2xl bg-white/10" />
            <div className="skeleton-shimmer-dark h-4 w-44 rounded-full bg-white/8" />
          </div>
          <div className="skeleton-shimmer-dark h-12 w-full max-w-md rounded-full bg-white/8" />
        </div>

        <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-7 lg:grid-cols-5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((slot) => (
            <div key={slot} className="skeleton-shimmer-dark flex flex-col">
              <div className="aspect-[4/3] w-full rounded-[var(--radius-card)] border border-white/10 bg-[var(--surface-obsidian-elevated)]" />
              <div className="mt-1.5 h-2 w-full rounded-sm bg-white/15" />
              <div className="mx-auto h-3.5 w-[88%] rounded-b-full bg-[var(--color-cta-primary)]/20" />
              <div className="mt-1.5 space-y-1.5">
                <div className="h-4 w-4/5 rounded bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-white/8" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
