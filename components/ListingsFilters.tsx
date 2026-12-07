"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { CategoryGroup } from "@/types";
import FilterSidebar from "@/components/FilterSidebar";

type Props = {
  categoryGroups: CategoryGroup[];
  states: string[];
  brands?: string[];
};

export default function ListingsFilters({ categoryGroups, states, brands = [] }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get("busca") ?? "");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchInput(searchParams.get("busca") ?? "");
  }, [searchParams]);

  useEffect(() => {
    if (filtersOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [filtersOpen]);

  function updateSearch(value: string) {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { update("busca", value); }, 300);
  }

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`/anuncios?${params.toString()}`);
  }

  const activeFilterCount = [
    searchParams.has("categoria"),
    searchParams.has("estado"),
    searchParams.has("tamanho"),
    searchParams.has("precoMin") || searchParams.has("precoMax"),
    searchParams.has("marca"),
    searchParams.has("anoMin"),
    searchParams.has("condicao"),
    searchParams.has("material"),
    searchParams.has("freio") || searchParams.has("aro") || searchParams.has("suspensao"),
    searchParams.has("tier"),
    searchParams.has("velocidades"),
    searchParams.has("aceita_troca") || searchParams.has("negociavel"),
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-3">
      {/* Category pills — always visible */}
      <div className="overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
        <div className="flex gap-2 min-w-max">
          <button
            onClick={() => update("categoria", "")}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border transition-colors whitespace-nowrap ${
              !searchParams.get("categoria")
                ? "bg-[#1E3A5F] text-white border-[#1E3A5F]"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            🚲 Todas
          </button>
          {(categoryGroups[0]?.subcategories ?? []).map((sub) => (
            <button
              key={sub.slug}
              onClick={() =>
                update(
                  "categoria",
                  searchParams.get("categoria") === sub.slug ? "" : sub.slug
                )
              }
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium border transition-colors whitespace-nowrap ${
                searchParams.get("categoria") === sub.slug
                  ? "bg-[#F97316] text-white border-[#F97316]"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:border-[#F97316]/50"
              }`}
            >
              {sub.icon} {sub.name}
            </button>
          ))}
        </div>
      </div>

      {/* Search + mobile filter button */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="filter-busca"
            type="search"
            placeholder="Buscar por marca, modelo ou título..."
            value={searchInput}
            onChange={(e) => updateSearch(e.target.value)}
            className="w-full pl-10 pr-4 bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg h-11 focus:border-[#F97316] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] placeholder:text-slate-400 transition-colors"
          />
        </div>

        {/* Mobile-only filter button — hidden when sidebar is visible */}
        <button
          onClick={() => setFiltersOpen(true)}
          aria-expanded={filtersOpen}
          aria-haspopup="dialog"
          className="md:hidden flex items-center gap-1.5 px-3 h-11 rounded-lg border border-slate-200 bg-white text-sm text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] transition-colors whitespace-nowrap"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
          </svg>
          Filtros{activeFilterCount > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#F97316] text-white text-[10px] font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile bottom sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filtros"
        className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${
          filtersOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/50"
          onClick={() => setFiltersOpen(false)}
        />

        <div
          className={`absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[90dvh] flex flex-col transition-transform duration-300 ${
            filtersOpen ? "translate-y-0" : "translate-y-full"
          }`}
        >
          <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
            <div className="w-10 h-1 rounded-full bg-slate-200" />
          </div>

          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 flex-shrink-0">
            <span className="font-black text-[#0F172A] text-base">
              Filtros{activeFilterCount > 0 && (
                <span className="ml-2 text-sm font-medium text-[#C2600A]">
                  {activeFilterCount} ativo{activeFilterCount > 1 ? "s" : ""}
                </span>
              )}
            </span>
            <button
              onClick={() => setFiltersOpen(false)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
              aria-label="Fechar filtros"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="overflow-y-auto flex-1 px-5 py-4">
            <FilterSidebar
              states={states}
              brands={brands}
              hideClear={false}
              buffered={true}
              onCommit={(params) => {
                router.push(`/anuncios?${params.toString()}`);
                setFiltersOpen(false);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
