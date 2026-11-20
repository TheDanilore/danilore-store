export default function LookbookLoading() {
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[var(--surface-page)]">
      {/* Header skeleton */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pt-3 sm:px-8 sm:pt-4">
        <div className="h-12 w-44 rounded-full bg-[var(--surface-card)]" />
        <div className="flex gap-2">
          <div className="h-12 w-12 rounded-full bg-[var(--surface-card)]" />
          <div className="h-12 w-28 rounded-full bg-[var(--surface-card)]" />
        </div>
      </div>

      {/* Top-left title skeleton */}
      <div className="fixed top-20 left-4 space-y-2.5 sm:top-24 sm:left-9">
        <div className="h-10 w-52 rounded-2xl bg-[var(--surface-card)] sm:h-12 sm:w-72" />
        <div className="h-4 w-64 rounded-full bg-[var(--surface-card)]" />
      </div>

      {/* Centered runway figure silhouette */}
      <div className="flex h-full items-center justify-center px-4">
        <div className="skeleton-shimmer h-[52dvh] w-[68vw] max-w-[340px] rounded-3xl sm:h-[72dvh]" />
      </div>

      {/* Bottom scrubber skeleton */}
      <div className="safe-bottom-pad fixed inset-x-0 bottom-3 flex items-center justify-between gap-4 px-4 sm:bottom-5 sm:px-9">
        <div className="h-3 flex-1 rounded-full bg-[var(--surface-card)]" />
        <div className="flex gap-2">
          <div className="h-12 w-12 rounded-full bg-[var(--surface-card)]" />
          <div className="h-12 w-12 rounded-full bg-[var(--surface-card)]" />
          <div className="h-12 w-12 rounded-full bg-[var(--surface-card)]" />
        </div>
      </div>
    </div>
  );
}
