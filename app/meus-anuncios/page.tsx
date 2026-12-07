"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { listings } from "@/lib/data/listings";
import type { Listing, PlanSlug } from "@/types";

const MY_LISTINGS = listings.slice(0, 5);

type Status = "ativo" | "vendido" | "expirado";

const INITIAL_SOLD = new Set(["2"]);
const EXPIRED_IDS = new Set(["4"]);

function getStatus(id: string, soldIds: Set<string>): Status {
  if (soldIds.has(id)) return "vendido";
  if (EXPIRED_IDS.has(id)) return "expirado";
  return "ativo";
}

const statusConfig: Record<Status, { label: string; className: string }> = {
  ativo: { label: "Ativo", className: "bg-emerald-100 text-emerald-700" },
  vendido: { label: "Vendido", className: "bg-slate-100 text-slate-500" },
  expirado: { label: "Expirado", className: "bg-red-100 text-red-600" },
};

const planConfig: Record<PlanSlug, { label: string; className: string }> = {
  free: { label: "Gratuito", className: "bg-slate-100 text-slate-500" },
  featured: { label: "Destaque", className: "bg-orange-100 text-orange-600" },
  store: { label: "Loja", className: "bg-amber-100 text-amber-700" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function Badge({ className, label }: { className: string; label: string }) {
  return (
    <span
      className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${className}`}
    >
      {label}
    </span>
  );
}

function ListingRow({
  listing,
  status,
  onMarkSold,
  onReactivate,
}: {
  listing: Listing;
  status: Status;
  onMarkSold: () => void;
  onReactivate: () => void;
}) {
  const sc = statusConfig[status];
  const pc = planConfig[listing.plan];
  const isActive = status === "ativo";
  const isSold = status === "vendido";
  const isExpired = status === "expirado";

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors">
      {/* Foto */}
      <div className="relative w-full sm:w-28 sm:flex-shrink-0 aspect-[16/9] sm:aspect-auto sm:h-20 rounded-lg overflow-hidden bg-slate-100">
        <Image
          src={listing.photos[0]}
          alt={listing.title}
          fill
          className="object-cover"
          unoptimized
        />
      </div>

      {/* Info */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-[#0F172A] text-sm leading-tight line-clamp-2 mb-1">
            {listing.title}
          </p>
          <p className="text-[#1E3A5F] font-bold text-base mb-2">
            {formatPrice(listing.priceCents)}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge label={pc.label} className={pc.className} />
            <Badge label={sc.label} className={sc.className} />
            <span className="text-xs text-slate-400">
              {formatDate(listing.createdAt)}
            </span>
          </div>
        </div>

        {/* Ações */}
        <div className="flex flex-row sm:flex-col gap-2 sm:flex-shrink-0">
          {isActive && (
            <>
              <Link
                href="/anunciar"
                className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] hover:border-slate-300 transition-colors"
              >
                Editar
              </Link>
              <button
                onClick={onMarkSold}
                className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] hover:border-slate-300 transition-colors whitespace-nowrap"
              >
                Marcar como vendido
              </button>
              {listing.plan === "free" && (
                <Link
                  href="/planos"
                  className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg bg-[#C2600A]/10 text-[#C2600A] hover:bg-[#C2600A]/20 transition-colors whitespace-nowrap"
                >
                  ↑ Fazer upgrade
                </Link>
              )}
            </>
          )}
          {isSold && (
            <button
              onClick={onReactivate}
              className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] transition-colors"
            >
              Reativar
            </button>
          )}
          {isExpired && (
            <Link
              href="/planos"
              className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg bg-[#F97316] text-white hover:bg-[#EA6C04] transition-colors"
            >
              Renovar
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MeusAnunciosPage() {
  const [soldIds, setSoldIds] = useState<Set<string>>(INITIAL_SOLD);

  function markSold(id: string) {
    setSoldIds((prev) => new Set([...prev, id]));
  }

  function reactivate(id: string) {
    setSoldIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  const statuses = MY_LISTINGS.map((l) => getStatus(l.id, soldIds));
  const totalAtivos = statuses.filter((s) => s === "ativo").length;
  const totalVendidos = statuses.filter((s) => s === "vendido").length;
  const totalExpirados = statuses.filter((s) => s === "expirado").length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Demo banner — topo */}
      <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-700">
        <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>
          <strong>Demonstração:</strong> Exibindo anúncios de exemplo. Após autenticação, você verá apenas os seus anúncios aqui.
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A]">Meus anúncios</h1>
          <p className="text-slate-500 text-sm mt-1">
            Gerencie seus anúncios e acompanhe o desempenho.
          </p>
        </div>
        <Link
          href="/anunciar"
          className="inline-flex items-center justify-center gap-2 bg-[#F97316] text-white font-bold text-sm h-11 px-5 rounded-xl hover:bg-[#EA6C04] transition-colors whitespace-nowrap"
        >
          <span>+</span> Novo anúncio
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: "Ativos", value: totalAtivos, color: "text-emerald-600" },
          { label: "Vendidos", value: totalVendidos, color: "text-slate-500" },
          { label: "Expirados", value: totalExpirados, color: "text-red-500" },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-slate-200 p-4 text-center"
          >
            <p className={`text-2xl sm:text-3xl font-black ${color}`}>{value}</p>
            <p className="text-xs text-slate-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Lista */}
      <div className="flex flex-col gap-3">
        {MY_LISTINGS.map((listing, i) => (
          <ListingRow
            key={listing.id}
            listing={listing}
            status={statuses[i]}
            onMarkSold={() => markSold(listing.id)}
            onReactivate={() => reactivate(listing.id)}
          />
        ))}
      </div>

    </div>
  );
}
