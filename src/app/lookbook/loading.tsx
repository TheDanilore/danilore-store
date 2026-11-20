export default function LookbookLoading() {
  return (
    <div className="relative flex h-dvh w-full flex-col justify-between overflow-hidden bg-[var(--surface-page)] px-4 pt-24 pb-8 sm:px-9">
      <div className="space-y-3">
        <div className="h-10 w-56 rounded-2xl bg-[var(--surface-card)]" />
        <div className="h-4 w-72 rounded-full bg-[var(--surface-card)]" />
      </div>

      <div className="mx-auto flex items-center justify-center gap-8">
        <div className="hidden h-[420px] w-[260px] rounded-2xl bg-[var(--surface-card)]/70 md:block" />
        <div className="h-[460px] w-[300px] rounded-2xl bg-[var(--surface-card)] sm:h-[560px] sm:w-[340px]" />
        <div className="hidden h-[420px] w-[260px] rounded-2xl bg-[var(--surface-card)]/70 md:block" />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="h-3 flex-1 rounded-full bg-[var(--surface-card)]" />
        <div className="flex gap-2">
          <div className="h-11 w-11 rounded-full bg-[var(--surface-card)]" />
          <div className="h-11 w-11 rounded-full bg-[var(--surface-card)]" />
        </div>
      </div>
    </div>
  );
}
