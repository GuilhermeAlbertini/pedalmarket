export default function ListingDetailLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6">
        <div className="h-4 bg-white/5 rounded-full w-16" />
        <div className="h-4 bg-white/5 rounded-full w-2" />
        <div className="h-4 bg-white/5 rounded-full w-20" />
        <div className="h-4 bg-white/5 rounded-full w-2" />
        <div className="h-4 bg-white/5 rounded-full w-48" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image skeleton */}
        <div className="flex flex-col gap-3">
          <div className="aspect-[4/3] rounded-xl bg-white/5" />
          <div className="flex gap-2">
            {[0, 1].map((i) => (
              <div key={i} className="h-16 w-24 rounded-lg bg-white/5 flex-shrink-0" />
            ))}
          </div>
        </div>

        {/* Info skeleton */}
        <div className="flex flex-col gap-5">
          <div className="h-5 bg-white/5 rounded-full w-20" />
          <div>
            <div className="h-3 bg-white/5 rounded-full w-24 mb-2" />
            <div className="h-8 bg-white/5 rounded-lg w-4/5 mb-1" />
            <div className="h-8 bg-white/5 rounded-lg w-3/5" />
          </div>
          <div className="h-9 bg-white/5 rounded-full w-36" />
          <div className="space-y-2">
            <div className="h-3 bg-white/5 rounded-full w-full" />
            <div className="h-3 bg-white/5 rounded-full w-5/6" />
            <div className="h-3 bg-white/5 rounded-full w-4/5" />
          </div>
          {/* CTA buttons */}
          <div className="flex gap-2">
            <div className="h-11 bg-white/5 rounded-xl flex-1" />
            <div className="h-11 bg-white/5 rounded-xl w-24" />
          </div>
          {/* Specs table */}
          <div className="rounded-xl border border-white/5 overflow-hidden">
            <div className="h-10 bg-white/5" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between px-4 py-3 border-t border-white/5">
                <div className="h-3 bg-white/5 rounded-full w-24" />
                <div className="h-3 bg-white/5 rounded-full w-32" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
