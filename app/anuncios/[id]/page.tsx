import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { listings } from "@/lib/data/listings";
import { getListingById } from "@/lib/store";
import { findBySlug } from "@/lib/data/categories";
import PhotoGallery from "@/components/PhotoGallery";
import ContactButton from "@/components/ContactButton";
import ReportModal from "@/components/ReportModal";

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
  return listings.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const listing = listings.find((l) => l.id === id) ?? await getListingById(id);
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

  const listing = listings.find((l) => l.id === id) ?? await getListingById(id);
  if (!listing) notFound();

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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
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

          {/* CTAs */}
          <ContactButton
            listingId={listing.id}
            title={listing.title}
            price={price}
            pageUrl={pageUrl}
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

          {/* Reportar */}
          <div className="text-center">
            <ReportModal listingId={listing.id} />
          </div>
        </div>
      </div>
    </div>
  );
}
