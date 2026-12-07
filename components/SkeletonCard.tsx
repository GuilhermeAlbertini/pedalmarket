export default function SkeletonCard() {
  return (
    <div className="flex flex-col rounded-xl overflow-hidden bg-white border border-slate-200 animate-pulse">
      <div className="aspect-[4/3] bg-slate-100" />
      <div className="p-3 flex flex-col gap-2.5">
        <div className="h-2.5 bg-slate-100 rounded-full w-1/4" />
        <div className="h-4 bg-slate-100 rounded-full w-4/5" />
        <div className="h-3 bg-slate-100 rounded-full w-1/2" />
        <div className="h-5 bg-slate-100 rounded-full w-1/3 mt-1" />
      </div>
    </div>
  );
}
