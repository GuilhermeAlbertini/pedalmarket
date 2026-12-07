import SkeletonCard from "@/components/SkeletonCard";

export default function AnunciosLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
      {/* Header */}
      <div className="mb-6">
        <div className="h-7 bg-white/5 rounded-full w-48 mb-2" />
        <div className="h-4 bg-white/5 rounded-full w-32" />
      </div>

      {/* Filters skeleton */}
      <div className="mb-8 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-9 bg-white/5 rounded-lg w-28" />
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}
