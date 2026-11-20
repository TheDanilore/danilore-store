export function ProductCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col"
    >
      <div className="skeleton-shimmer aspect-square w-full rounded-[var(--radius-card)]" />
      <div className="mx-4 mt-1.5 h-1 rounded-full bg-[var(--surface-shelf-ledge)]" />
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="h-5 w-2/3 rounded-md bg-[var(--surface-card)]" />
        <div className="h-5 w-16 rounded-md bg-[var(--surface-card)]" />
      </div>
      <div className="mt-2 h-3.5 w-1/2 rounded-md bg-[var(--surface-card)]" />
      <div className="mt-auto flex flex-col gap-2.5 pt-4">
        <div className="flex gap-1.5">
          <div className="h-12 w-14 rounded-xl bg-[var(--surface-card)] lg:h-10" />
          <div className="h-12 w-14 rounded-xl bg-[var(--surface-card)] lg:h-10" />
          <div className="h-12 w-14 rounded-xl bg-[var(--surface-card)] lg:h-10" />
        </div>
        <div className="h-12 w-full rounded-full bg-[var(--surface-card)]" />
      </div>
    </div>
  );
}
