export default function StorefrontLoading() {
  return (
    <div className="min-h-screen bg-[#F3F1ED]">
      {/* Obsidian Hero Skeleton */}
      <div className="bg-[#111113] pt-24 pb-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5 lg:pt-8">
            <div className="h-14 w-3/4 rounded-2xl bg-white/10" />
            <div className="h-14 w-2/3 rounded-2xl bg-white/10" />
            <div className="mt-4 h-5 w-full max-w-sm rounded-full bg-white/8" />
            <div className="h-11 w-48 rounded-full bg-[#C87A4B]/40" />
          </div>
          <div className="lg:col-span-7">
            <div className="aspect-[4/3] w-full rounded-3xl bg-white/8" />
          </div>
        </div>
      </div>

      {/* Category + Grid Skeleton */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="mb-8 flex gap-2">
          <div className="h-10 w-24 rounded-full bg-[#E9E6DF]" />
          <div className="h-10 w-24 rounded-full bg-[#E9E6DF]" />
          <div className="h-10 w-24 rounded-full bg-[#E9E6DF]" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((slot) => (
            <div key={slot} className="space-y-3">
              <div className="aspect-square rounded-2xl bg-[#E9E6DF]" />
              <div className="h-4 w-2/3 rounded-full bg-[#E9E6DF]" />
              <div className="h-3 w-1/2 rounded-full bg-[#E9E6DF]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
