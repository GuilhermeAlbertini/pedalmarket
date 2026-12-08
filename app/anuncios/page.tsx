import { Suspense } from "react";
import Link from "next/link";
import { categoryGroups, findBySlug } from "@/lib/data/categories";
import { getAllListings } from "@/lib/store";
import ListingCard from "@/components/ListingCard";
import ListingsFilters from "@/components/ListingsFilters";
import FilterSidebar from "@/components/FilterSidebar";
import SearchAlertForm from "@/components/SearchAlertForm";
import type { Listing } from "@/types";

export const revalidate = 30;

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const PER_PAGE = 24;

function getString(val: string | string[] | undefined): string {
  return typeof val === "string" ? val : "";
}

function getArray(val: string | string[] | undefined): string[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

const planOrder: Record<string, number> = { store: 2, featured: 1, free: 0 };

function matchesFrameSize(listingSize: string | undefined, filterSize: string): boolean {
  if (!listingSize) return false;
  const norm = (s: string) => s.toLowerCase().trim();
  const ls = norm(listingSize);
  const fs = norm(filterSize);
  if (ls === fs) return true;
  // M/L matches M or L
  if (ls.includes('/')) {
    return ls.split('/').map(norm).includes(fs);
  }
  return false;
}

type FlatParams = {
  categoria: string;
  estado: string;
  tamanho: string[];
  precoMin: string;
  precoMax: string;
  busca: string;
  ordem: string;
  page: string;
  marca: string;
  anoMin: number;
  anoMax: number;
  condicao: string[];
  material: string[];
  freio: string[];
  aro: string[];
  suspensao: string[];
  tier: string[];
  velocidades: string[];
  aceita_troca: string;
  negociavel: string;
};

const subNameMap = new Map(
  categoryGroups.flatMap((g) => g.subcategories.map((s) => [s.slug, s.name]))
);

function applyFilters(all: Listing[], sp: FlatParams): Listing[] {
  const filtered = all.filter((l) => {
    if (sp.categoria) {
      const matchesGroup = l.group === sp.categoria;
      const matchesSub = l.subcategory === sp.categoria;
      if (!matchesGroup && !matchesSub) return false;
    }
    if (sp.estado && l.state !== sp.estado) return false;
    if (sp.tamanho.length > 0 && !sp.tamanho.some((t) => matchesFrameSize(l.frameSize, t))) return false;
    if (sp.precoMin && l.priceCents < Number(sp.precoMin) * 100) return false;
    if (sp.precoMax && l.priceCents > Number(sp.precoMax) * 100) return false;
    if (sp.busca) {
      const q = sp.busca.toLowerCase();
      const subName = subNameMap.get(l.subcategory)?.toLowerCase() ?? "";
      if (
        !l.title.toLowerCase().includes(q) &&
        !l.brand.toLowerCase().includes(q) &&
        !l.model.toLowerCase().includes(q) &&
        !l.description.toLowerCase().includes(q) &&
        !subName.includes(q)
      )
        return false;
    }
    if (sp.condicao.length > 0 && !sp.condicao.includes(l.condition)) return false;
    if (sp.material.length > 0) {
      if (!l.frameMaterial || !sp.material.includes(l.frameMaterial)) return false;
    }
    if (sp.freio.length > 0) {
      if (!l.brakeType || !sp.freio.includes(l.brakeType)) return false;
    }
    if (sp.aro.length > 0) {
      if (!l.wheelDiameter || !sp.aro.includes(l.wheelDiameter)) return false;
    }
    if (sp.suspensao.length > 0) {
      if (!l.suspensionType || !sp.suspensao.includes(l.suspensionType)) return false;
    }
    if (sp.tier.length > 0) {
      if (!l.groupsetTier || !sp.tier.includes(l.groupsetTier)) return false;
    }
    if (sp.velocidades.length > 0) {
      if (!l.drivetrainSpeeds || !sp.velocidades.includes(l.drivetrainSpeeds)) return false;
    }
    if (sp.aceita_troca === "1" && !l.acceptsTrade) return false;
    if (sp.negociavel === "1" && !l.negotiable) return false;
    if (sp.marca && !l.brand.toLowerCase().includes(sp.marca.toLowerCase())) return false;
    if (sp.anoMin > 0 && l.year < sp.anoMin) return false;
    if (sp.anoMax > 0 && l.year > sp.anoMax) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sp.ordem === "menor_preco") return a.priceCents - b.priceCents;
    if (sp.ordem === "maior_preco") return b.priceCents - a.priceCents;
    if (sp.ordem === "recentes")
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    const planDiff = (planOrder[b.plan] ?? 0) - (planOrder[a.plan] ?? 0);
    if (planDiff !== 0) return planDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function buildPageUrl(sp: FlatParams, page: number): string {
  const params = new URLSearchParams();
  if (sp.categoria) params.set("categoria", sp.categoria);
  if (sp.estado) params.set("estado", sp.estado);
  sp.tamanho.forEach((t) => params.append("tamanho", t));
  if (sp.precoMin) params.set("precoMin", sp.precoMin);
  if (sp.precoMax) params.set("precoMax", sp.precoMax);
  if (sp.busca) params.set("busca", sp.busca);
  if (sp.ordem) params.set("ordem", sp.ordem);
  if (sp.marca) params.set("marca", sp.marca);
  if (sp.anoMin > 0) params.set("anoMin", String(sp.anoMin));
  if (sp.anoMax > 0) params.set("anoMax", String(sp.anoMax));
  sp.condicao.forEach((c) => params.append("condicao", c));
  sp.material.forEach((m) => params.append("material", m));
  sp.freio.forEach((f) => params.append("freio", f));
  sp.aro.forEach((a) => params.append("aro", a));
  sp.suspensao.forEach((s) => params.append("suspensao", s));
  sp.tier.forEach((t) => params.append("tier", t));
  sp.velocidades.forEach((v) => params.append("velocidades", v));
  if (sp.aceita_troca) params.set("aceita_troca", sp.aceita_troca);
  if (sp.negociavel) params.set("negociavel", sp.negociavel);
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
  const qs = params.toString();
  return `/anuncios${qs ? `?${qs}` : ""}`;
}

export default async function AnunciosPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const flat: FlatParams = {
    categoria: getString(sp.categoria),
    estado: getString(sp.estado),
    tamanho: getArray(sp.tamanho),
    precoMin: getString(sp.precoMin),
    precoMax: getString(sp.precoMax),
    busca: getString(sp.busca),
    ordem: getString(sp.ordem),
    page: getString(sp.page),
    marca: getString(sp.marca),
    anoMin: sp.anoMin ? parseInt(getString(sp.anoMin), 10) : 0,
    anoMax: sp.anoMax ? parseInt(getString(sp.anoMax), 10) : 0,
    condicao: getArray(sp.condicao),
    material: getArray(sp.material),
    freio: getArray(sp.freio),
    aro: getArray(sp.aro),
    suspensao: getArray(sp.suspensao),
    tier: getArray(sp.tier),
    velocidades: getArray(sp.velocidades),
    aceita_troca: getString(sp.aceita_troca),
    negociavel: getString(sp.negociavel),
  };

  const page = Math.max(1, parseInt(flat.page || "1", 10));

  const allListings = await getAllListings();
  const uniqueStates = [...new Set(allListings.map((l) => l.state))].sort();
  const uniqueBrands = [...new Set(allListings.map((l) => l.brand))].sort();
  const results = applyFilters(allListings, flat);

  const totalPages = Math.ceil(results.length / PER_PAGE);
  const paginated = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  let pageTitle = "Todos os anúncios";
  if (flat.categoria) {
    const found = findBySlug(flat.categoria);
    if (found?.type === "group") pageTitle = found.group.name;
    if (found?.type === "subcategory") pageTitle = found.subcategory.name;
  }
  if (flat.busca) pageTitle = `Resultados para "${flat.busca}"`;

  const alertStatus = getString(sp.alerta);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Alert confirmation/cancellation banners */}
      {alertStatus === "confirmado" && (
        <div className="mb-4 flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Alerta confirmado! Você será avisado quando aparecer uma bike com seus critérios.
        </div>
      )}
      {alertStatus === "cancelado" && (
        <div className="mb-4 flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
          Alerta cancelado. Você não receberá mais notificações deste alerta.
        </div>
      )}
      {alertStatus === "invalido" && (
        <div className="mb-4 flex items-center gap-3 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          Link inválido ou expirado. Crie um novo alerta se precisar.
        </div>
      )}

      {/* Category pills + search bar — full width */}
      <div className="mb-6">
        <Suspense fallback={null}>
          <ListingsFilters
            categoryGroups={categoryGroups}
            states={uniqueStates}
            brands={uniqueBrands}
          />
        </Suspense>
      </div>

      {/* Two-column layout: sidebar (desktop) + main */}
      <div className="flex gap-6 items-start">
        {/* Sidebar — hidden on mobile, visible at md+ */}
        <aside className="hidden md:block w-52 flex-shrink-0">
          <div className="sticky top-6 max-h-[calc(100vh-5rem)] overflow-y-auto pb-6 pr-1">
            <Suspense fallback={null}>
              <FilterSidebar states={uniqueStates} brands={uniqueBrands} />
            </Suspense>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="mb-4">
            <h1 className="text-xl sm:text-2xl font-black text-[#0F172A]">{pageTitle}</h1>
            <p className="text-sm text-slate-500 mt-1">
              {results.length}{" "}
              {results.length === 1 ? "anúncio encontrado" : "anúncios encontrados"}
              {totalPages > 1 && ` · página ${page} de ${totalPages}`}
            </p>
          </div>

          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-6 text-center max-w-xl mx-auto">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
                <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-1 text-[#0F172A]">Nenhum anúncio encontrado</h3>
                <p className="text-slate-500 text-sm max-w-xs mx-auto">
                  Ajuste os filtros ou crie um alerta para ser avisado quando aparecer uma bike assim.
                </p>
              </div>
              <Link
                href="/anuncios"
                className="text-[#C2600A] text-sm font-semibold hover:text-[#EA6C04] hover:underline transition-colors"
              >
                Limpar filtros e busca
              </Link>

              {/* Alert form — pre-fills with current search */}
              <div className="w-full border-t border-slate-100 pt-6 text-left">
                <SearchAlertForm
                  defaultSubcategoria={flat.categoria}
                  defaultEstado={flat.estado}
                  defaultPrecoMax={flat.precoMax}
                  defaultMarca={flat.marca}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-3 sm:gap-4">
                {paginated.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {/* Paginação */}
              {totalPages > 1 && (
                <nav
                  className="flex items-center justify-center gap-2 mt-10"
                  aria-label="Paginação"
                >
                  {page > 1 && (
                    <Link
                      href={buildPageUrl(flat, page - 1)}
                      className="flex items-center gap-1 px-3 h-9 rounded-lg border border-slate-200 text-sm text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300 transition-colors bg-white"
                    >
                      ← Anterior
                    </Link>
                  )}

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                    .reduce<(number | "…")[]>((acc, p, i, arr) => {
                      if (i > 0 && (p as number) - (arr[i - 1] as number) > 1) acc.push("…");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((item, i) =>
                      item === "…" ? (
                        <span key={`ellipsis-${i}`} className="px-1 text-slate-400 text-sm">
                          …
                        </span>
                      ) : (
                        <Link
                          key={item}
                          href={buildPageUrl(flat, item as number)}
                          className={`flex items-center justify-center w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                            item === page
                              ? "bg-[#F97316] text-white"
                              : "border border-slate-200 bg-white text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300"
                          }`}
                          aria-current={item === page ? "page" : undefined}
                        >
                          {item}
                        </Link>
                      )
                    )}

                  {page < totalPages && (
                    <Link
                      href={buildPageUrl(flat, page + 1)}
                      className="flex items-center gap-1 px-3 h-9 rounded-lg border border-slate-200 text-sm text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300 transition-colors bg-white"
                    >
                      Próxima →
                    </Link>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
