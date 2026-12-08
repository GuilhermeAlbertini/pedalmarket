import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getListingById } from "@/lib/store";
import { findBySlug } from "@/lib/data/categories";
import PhotoGallery from "@/components/PhotoGallery";
import ContactButton from "@/components/ContactButton";
import ReportModal from "@/components/ReportModal";
import StickyContactBar from "@/components/StickyContactBar";
import NearbyPartnersWidget from "@/components/NearbyPartnersWidget";
import { getSellerPublicIdByListingId } from "@/lib/seller-store";
import { getPartnersNearListing } from "@/lib/partners-store";

export const revalidate = 30;
export const dynamicParams = true;

type Params = Promise<{ id: string }>;

const conditionLabel = {
  novo: "Novo",
  usado_excelente: "Ótimo",
  usado_bom: "Bom",
  usado_regular: "Regular",
} as const;

const materialLabel = {
  carbono: "Carbono",
  aluminio: "Alumínio",
  aco: "Aço",
  titanio: "Titânio",
  outro: "Outro",
} as const;

const brakeTypeLabel = {
  disco_hidraulico: "Disco hidráulico",
  disco_mecanico: "Disco mecânico",
  rim_brake: "Rim brake",
  outro: "Outro",
} as const;

const wheelDiameterLabel = {
  "700c": "700c",
  "650b": "650b",
  "29": '29"',
  "27_5": '27.5"',
  "26": '26"',
  "20": '20"',
  outro: "Outro",
} as const;

const suspensionTypeLabel = {
  rigida: "Rígida",
  hardtail: "Hardtail",
  dianteira_only: "Dianteira",
  full_suspension: "Full suspension",
} as const;

const groupsetTierLabel = {
  entry: "Entrada",
  mid: "Médio",
  high: "Alto desempenho",
  top: "Topo de linha",
} as const;

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const INSURANCE_URL = process.env.INSURANCE_PARTNER_URL ?? "";

function daysAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days === 0) return "hoje";
  if (days === 1) return "ontem";
  return `há ${days} dias`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) return {};

  const title = listing.title;
  const description = Array.from(listing.description).slice(0, 155).join("");
  const image = listing.photos[0];
  const url = `${BASE_URL}/anuncios/${listing.id}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      siteName: "PedalMarket",
      locale: "pt_BR",
      type: "website",
      images: [{ url: image, width: 800, height: 600, alt: listing.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ListingDetailPage({ params }: { params: Params }) {
  const { id } = await params;

  if (!/^(?:\d+|s-\d+-[a-f0-9]{8,})$/.test(id)) notFound();

  const listing = await getListingById(id);
  if (!listing) notFound();

  const [sellerPublicId, nearbyPartners] = await Promise.all([
    getSellerPublicIdByListingId(id).catch(() => null),
    getPartnersNearListing(listing.city, listing.state, undefined, 3).catch(() => []),
  ]);

  const groupInfo = findBySlug(listing.group);
  const subcategoryInfo = findBySlug(listing.subcategory);

  const groupName = groupInfo?.type === "group" ? groupInfo.group.name : listing.group;
  const subcategoryName =
    subcategoryInfo?.type === "subcategory"
      ? subcategoryInfo.subcategory.name
      : listing.subcategory;

  const price = (listing.priceCents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const pageUrl = `${BASE_URL}/anuncios/${listing.id}`;

  const specs: { label: string; value: string }[] = [
    { label: "Marca", value: listing.brand },
    { label: "Modelo", value: listing.model },
    { label: "Ano", value: String(listing.year) },
    ...(listing.frameSize ? [{ label: "Tamanho do quadro", value: listing.frameSize }] : []),
    ...(listing.frameMaterial ? [{ label: "Material", value: materialLabel[listing.frameMaterial] }] : []),
    ...(listing.brakeType ? [{ label: "Freio", value: brakeTypeLabel[listing.brakeType] }] : []),
    ...(listing.wheelDiameter ? [{ label: "Aro", value: wheelDiameterLabel[listing.wheelDiameter] }] : []),
    ...(listing.suspensionType ? [{ label: "Suspensão", value: suspensionTypeLabel[listing.suspensionType] }] : []),
    ...(listing.groupset ? [{ label: "Grupo", value: listing.groupset }] : []),
    ...(listing.wheelset ? [{ label: "Rodas", value: listing.wheelset }] : []),
    ...(listing.serialNumber ? [{ label: "Número de série", value: listing.serialNumber }] : []),
    ...(listing.groupsetTier ? [{ label: "Nível do grupo", value: groupsetTierLabel[listing.groupsetTier] }] : []),
    ...(listing.drivetrainSpeeds ? [{ label: "Velocidades", value: `${listing.drivetrainSpeeds}v` }] : []),
    { label: "Condição", value: conditionLabel[listing.condition] },
    { label: "Cidade", value: `${listing.city} — ${listing.state}` },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 pb-24 sm:pb-8">
      {/* Mobile: botão voltar simples */}
      <Link
        href="/anuncios"
        className="sm:hidden inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#1E3A5F] transition-colors mb-6 min-h-[44px] -ml-1 pl-1 pr-3"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Anúncios
      </Link>

      {/* Desktop: breadcrumb completo */}
      <nav className="hidden sm:flex items-center gap-2 text-sm text-slate-500 mb-6 overflow-hidden">
        <Link href="/anuncios" className="hover:text-[#1E3A5F] transition-colors whitespace-nowrap">
          Anúncios
        </Link>
        <span>/</span>
        <Link
          href={`/categorias/${listing.group}`}
          className="hover:text-[#1E3A5F] transition-colors whitespace-nowrap"
        >
          {groupName}
        </Link>
        <span>/</span>
        <Link
          href={`/categorias/${listing.subcategory}`}
          className="hover:text-[#1E3A5F] transition-colors whitespace-nowrap"
        >
          {subcategoryName}
        </Link>
        <span>/</span>
        <span className="text-[#0F172A] line-clamp-1">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Galeria */}
        <PhotoGallery photos={listing.photos} title={listing.title} />

        {/* Info */}
        <div className="flex flex-col gap-5">
          {listing.plan === "featured" && (
            <span className="inline-block self-start bg-[#F97316] text-white text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
              Destaque
            </span>
          )}
          {listing.plan === "store" && (
            <span className="inline-block self-start bg-amber-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide">
              Loja
            </span>
          )}

          <div>
            <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">
              {listing.brand}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black leading-tight text-[#0F172A]">
              {listing.title}
            </h1>
          </div>

          <div>
            <p className="text-3xl font-black text-[#1E3A5F]">{price}</p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <p className="text-xs text-slate-500">
                Publicado {daysAgo(listing.createdAt)} · {formatDate(listing.createdAt)}
              </p>
              {listing.negotiable && (
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wide">
                  Negociável
                </span>
              )}
              {listing.acceptsTrade && (
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 uppercase tracking-wide">
                  Aceita troca
                </span>
              )}
            </div>
          </div>

          <p className="text-slate-600 text-sm leading-relaxed">
            {listing.description}
          </p>

          {/* Aviso anti-golpe */}
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <span>
              <strong>Dica de segurança:</strong> Encontre-se presencialmente, verifique o chassi e a nota fiscal. Nunca faça depósito antes de ver a bike.
            </span>
          </div>

          {/* Sobre o vendedor */}
          {sellerPublicId && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Sobre o vendedor</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1E3A5F] flex items-center justify-center text-white text-sm font-black flex-shrink-0">
                  {sellerPublicId.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-bold text-[#0F172A]">Vendedor verificado</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                      </svg>
                      Identidade verificada
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">CPF verificado pelo PedalMarket</p>
                </div>
              </div>
              <Link
                href={`/vendedor/${sellerPublicId}`}
                className="inline-block mt-3 text-xs font-semibold text-[#F97316] hover:text-[#EA6C04] transition-colors"
              >
                Ver outros anúncios deste vendedor →
              </Link>
            </div>
          )}

          {/* Verificar serial */}
          {listing.serialNumber && (
            <Link
              href={`/verificar?q=${encodeURIComponent(listing.serialNumber)}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1E3A5F] hover:text-[#C2600A] transition-colors"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
              Verificar serial desta bike
            </Link>
          )}

          {/* CTAs */}
          <ContactButton
            listingId={listing.id}
            title={listing.title}
            price={price}
            pageUrl={pageUrl}
            hasEmail={!!listing.contactEmail}
            acceptsCall={listing.acceptsCall ?? false}
          />

          {/* Serviços próximos */}
          <NearbyPartnersWidget
            partners={nearbyPartners}
            listingId={listing.id}
            city={listing.city}
          />

          {/* Specs */}
          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Especificações
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {specs.map(({ label, value }) => (
                <div key={label} className="grid grid-cols-2 gap-2 px-4 py-3 text-sm bg-white">
                  <span className="text-slate-500 min-w-0 break-words">{label}</span>
                  <span className="text-[#0F172A] font-medium text-right min-w-0 break-words">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Banner de seguro */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[#1E3A5F]/5 border border-[#1E3A5F]/12 text-sm">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-[#1E3A5F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
            <div className="flex-1">
              <p className="font-semibold text-[#0F172A] mb-0.5">Proteja sua bike</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Seguros para bicicleta cobrem roubo, furto e danos. Vale a pena conferir antes de fechar negócio.
              </p>
              {INSURANCE_URL ? (
                <a
                  href={INSURANCE_URL}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-block mt-2 text-xs font-bold text-[#F97316] hover:text-[#EA6C04] transition-colors"
                >
                  Cotar seguro para bike →
                </a>
              ) : (
                <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase tracking-wide">
                  Em breve
                </span>
              )}
            </div>
          </div>

          {/* Reportar */}
          <div className="text-center">
            <ReportModal listingId={listing.id} />
          </div>
        </div>
      </div>

      {/* Sticky CTA — mobile only */}
      <StickyContactBar
        listingId={listing.id}
        title={listing.title}
        price={price}
        pageUrl={pageUrl}
        acceptsCall={listing.acceptsCall ?? false}
      />
    </div>
  );
}
