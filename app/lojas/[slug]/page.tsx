import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPartnerBySlug } from "@/lib/partners-store";
import type { PartnerType } from "@/lib/partners-store";

export const revalidate = 300;
export const dynamicParams = true;

type Params = Promise<{ slug: string }>;

const typeLabel: Record<PartnerType, string> = {
  bike_shop: "Bike Shop",
  oficina: "Oficina",
  bike_fitter: "Bike Fitter",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const partner = await getPartnerBySlug(slug);
  if (!partner) return {};
  return {
    title: `${partner.name} | Lojas PedalMarket`,
    description: partner.description ?? `${typeLabel[partner.type]} em ${partner.city}, ${partner.state}.`,
  };
}

export async function generateStaticParams() {
  return [];
}

export default async function PartnerPage({ params }: { params: Params }) {
  const { slug } = await params;
  const partner = await getPartnerBySlug(slug);
  if (!partner) notFound();

  const initials = partner.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Voltar */}
      <Link
        href="/lojas"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#1E3A5F] transition-colors mb-6"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Todas as lojas
      </Link>

      {/* Header do perfil */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#1E3A5F] flex items-center justify-center text-white text-xl font-black flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 flex-wrap">
              <h1 className="text-xl font-black text-[#0F172A] leading-tight">{partner.name}</h1>
              {partner.effectivePlan !== "free" && (
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wide flex-shrink-0">
                  Parceiro Verificado
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              {typeLabel[partner.type]} · {partner.city}, {partner.state}
            </p>
            {partner.address && (
              <p className="text-xs text-slate-400 mt-1">{partner.address}</p>
            )}
          </div>
        </div>

        {partner.description && (
          <p className="mt-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
            {partner.description}
          </p>
        )}
      </div>

      {/* Serviços */}
      {partner.services.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-4">
          <h2 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
            Serviços
          </h2>
          <div className="flex flex-wrap gap-2">
            {partner.services.map((s) => (
              <span
                key={s}
                className="text-xs font-medium px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Marcas */}
      {partner.brands.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-4">
          <h2 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wide">
            Especialidades
          </h2>
          <p className="text-sm text-slate-600">{partner.brands.join(", ")}</p>
        </div>
      )}

      {/* CTA */}
      <div className="flex flex-col gap-3 mt-6">
        {partner.whatsapp && (
          <a
            href={`/api/parceiro/ir?to=${partner.id}&source=profile`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 bg-[#25d366] text-white font-bold text-sm h-12 rounded-xl hover:bg-[#1fbd5a] transition-colors"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.116 1.522 5.846L0 24l6.335-1.502A11.933 11.933 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.806 9.806 0 01-5.001-1.368l-.36-.213-3.757.89.952-3.663-.234-.376A9.818 9.818 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182S21.818 6.58 21.818 12 17.42 21.818 12 21.818z" />
            </svg>
            Falar via WhatsApp
          </a>
        )}

        <div className="flex gap-3">
          {partner.website && (
            <a
              href={partner.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 border border-slate-200 text-sm text-slate-600 font-semibold h-11 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
              Site
            </a>
          )}
          <Link
            href="/lojas"
            className="flex-1 flex items-center justify-center gap-2 border border-slate-200 text-sm text-slate-600 font-semibold h-11 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Ver outras lojas
          </Link>
        </div>
      </div>
    </div>
  );
}
