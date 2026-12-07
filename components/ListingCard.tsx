import Link from "next/link";
import type { Listing } from "@/types";
import ImageWithFallback from "@/components/ImageWithFallback";

type Props = { listing: Listing; priority?: boolean };

const conditionLabel: Record<Listing["condition"], string> = {
  novo: "Novo",
  usado_excelente: "Ótimo",
  usado_bom: "Bom",
  usado_regular: "Regular",
};

const planBadge: Record<
  Listing["plan"],
  { label: string; className: string } | null
> = {
  free: null,
  featured: {
    label: "Destaque",
    className: "bg-[#F97316] text-white",
  },
  store: {
    label: "Loja",
    className: "bg-amber-500 text-white",
  },
};

function daysAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return "hoje";
  if (days === 1) return "há 1 dia";
  return `há ${days} dias`;
}

export default function ListingCard({ listing, priority = false }: Props) {
  const price = (listing.priceCents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const badge = planBadge[listing.plan];
  const isPromoted = listing.plan !== "free";

  return (
    <Link
      href={`/anuncios/${listing.id}`}
      className={`group flex flex-col rounded-xl overflow-hidden bg-white transition-all duration-200 hover:shadow-lg ${
        isPromoted
          ? "border border-[#F97316]/40 hover:border-[#F97316]/70 hover:shadow-orange-100"
          : "border border-slate-200 hover:border-slate-300 hover:shadow-slate-100"
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <ImageWithFallback
          src={listing.photos[0]}
          alt={listing.title}
          fill
          priority={priority}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          unoptimized
          fallbackClassName="w-full h-full flex flex-col items-center justify-center gap-1 bg-slate-100 text-slate-400"
        />
        {badge && (
          <span
            className={`absolute top-2 left-2 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${badge.className}`}
          >
            {badge.label}
          </span>
        )}
        <span className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full backdrop-blur-sm">
          {conditionLabel[listing.condition]}
        </span>
      </div>

      <div className="flex flex-col gap-1 p-3">
        <p className="text-xs text-slate-400 uppercase tracking-wider">
          {listing.brand}
        </p>
        <h3 className="font-bold text-[#0F172A] leading-tight line-clamp-2 text-sm">
          {listing.title}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {listing.city}, {listing.state}
          {listing.frameSize && (
            <span className="ml-2 text-slate-400">· {listing.frameSize}</span>
          )}
        </p>
        <div className="flex items-baseline justify-between mt-1">
          <p className="text-[#1E3A5F] font-black text-lg">{price}</p>
          <p className="text-[10px] text-slate-400">{daysAgo(listing.createdAt)}</p>
        </div>
      </div>
    </Link>
  );
}
