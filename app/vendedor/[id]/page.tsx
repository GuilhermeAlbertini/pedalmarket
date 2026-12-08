import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getSellerByPublicId } from "@/lib/seller-store";
import ListingCard from "@/components/ListingCard";
import type { Listing } from "@/types";

export const revalidate = 60;
export const dynamicParams = true;

type Params = Promise<{ id: string }>;

function memberSinceLabel(iso: string): string {
  const months = Math.floor(
    (Date.now() - new Date(iso).getTime()) / (30 * 24 * 60 * 60 * 1000)
  );
  if (months < 1) return "membro recente";
  if (months === 1) return "membro há 1 mês";
  if (months < 12) return `membro há ${months} meses`;
  const years = Math.floor(months / 12);
  return `membro há ${years} ${years === 1 ? "ano" : "anos"}`;
}

function getInitials(publicId: string): string {
  // Use first two chars of public_id as decorative initials since we don't have the name
  return publicId.slice(0, 2).toUpperCase();
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const result = await getSellerByPublicId(id);
  if (!result) return {};
  return {
    title: `Vendedor verificado | PedalMarket`,
    description: `${result.profile.publishedCount} ${result.profile.publishedCount === 1 ? "bike anunciada" : "bikes anunciadas"} · ${memberSinceLabel(result.profile.memberSince)}`,
  };
}

export async function generateStaticParams() {
  return [];
}

export default async function SellerProfilePage({ params }: { params: Params }) {
  const { id } = await params;
  const result = await getSellerByPublicId(id);
  if (!result) notFound();

  const { profile, listings } = result;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Profile card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-full bg-[#1E3A5F] flex items-center justify-center text-white text-xl font-black flex-shrink-0">
            {getInitials(profile.publicId)}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap mb-1">
              <h1 className="text-lg font-black text-[#0F172A]">Vendedor Verificado</h1>
              {/* Identity badge */}
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
                Identidade verificada
              </span>
            </div>
            <p className="text-sm text-slate-500 capitalize">
              {memberSinceLabel(profile.memberSince)}
            </p>

            {/* Stats */}
            <div className="flex items-center justify-center sm:justify-start gap-4 mt-4 flex-wrap">
              <div className="text-center">
                <p className="text-xl font-black text-[#1E3A5F]">{profile.publishedCount}</p>
                <p className="text-xs text-slate-400">{profile.publishedCount === 1 ? "bike ativa" : "bikes ativas"}</p>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center">
                <p className="text-xl font-black text-[#1E3A5F]">0</p>
                <p className="text-xs text-slate-400">reclamações</p>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center">
                <p className="text-xs font-semibold text-slate-500">CPF verificado</p>
                <p className="text-xs text-slate-400">pelo PedalMarket</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Listings */}
      <div>
        <h2 className="text-base font-black text-[#0F172A] mb-4">
          {listings.length > 0
            ? `${listings.length} ${listings.length === 1 ? "anúncio ativo" : "anúncios ativos"}`
            : "Nenhum anúncio ativo"}
        </h2>

        {listings.length === 0 ? (
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-10 text-center">
            <p className="text-slate-500 text-sm mb-4">Nenhum anúncio ativo no momento.</p>
            <Link
              href="/anuncios"
              className="text-sm font-semibold text-[#F97316] hover:underline"
            >
              Ver anúncios da plataforma →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((l) => (
              <ListingCard
                key={l.id}
                listing={l as unknown as Listing}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
