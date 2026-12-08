"use client";

import { useState } from "react";
import type { PartnerBusiness } from "@/lib/partners-store";

type Props = {
  partners: PartnerBusiness[];
  listingId: string;
  city: string;
};

export default function NearbyPartnersWidget({ partners, listingId, city }: Props) {
  const [open, setOpen] = useState(false);

  if (partners.length === 0) return null;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
          </svg>
          <span className="text-sm font-semibold text-slate-600">
            Serviços próximos em {city}
          </span>
          <span className="text-xs text-slate-400">({partners.length})</span>
        </div>
        <svg
          className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-slate-200 divide-y divide-slate-100">
          {partners.map((p) => {
            const initials = p.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
            const typeLabel = { bike_shop: "Bike Shop", oficina: "Oficina", bike_fitter: "Bike Fitter" }[p.type];
            return (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-lg bg-[#1E3A5F] flex items-center justify-center text-white text-xs font-black flex-shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A] leading-tight truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{typeLabel} · {p.city}</p>
                  {p.services.length > 0 && (
                    <p className="text-xs text-slate-400 truncate">{p.services.slice(0, 2).join(" · ")}</p>
                  )}
                </div>
                <a
                  href={`/api/parceiro/ir?to=${p.id}&source=listing&from=${listingId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 text-xs font-bold text-[#F97316] hover:text-[#EA6C04] transition-colors whitespace-nowrap"
                >
                  Falar →
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
