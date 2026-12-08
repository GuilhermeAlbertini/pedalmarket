"use client";

import { useState } from "react";

type Props = {
  listingId: string;
  title: string;
  price: string;
  pageUrl: string;
  acceptsCall?: boolean;
};

export default function StickyContactBar({ listingId, title, price, pageUrl, acceptsCall = false }: Props) {
  const [loading, setLoading] = useState(false);
  const [contact, setContact] = useState<{ whatsapp: string; acceptsCall: boolean } | null>(null);

  async function fetchContact() {
    if (contact) return contact;
    const res = await fetch(`/api/listings/${listingId}/contact`, { method: "POST" });
    if (!res.ok) throw new Error();
    const data = (await res.json()) as { whatsapp: string; acceptsCall: boolean };
    setContact(data);
    return data;
  }

  async function openWhatsApp() {
    setLoading(true);
    try {
      const data = await fetchContact();
      const msg = encodeURIComponent(
        `Olá! Tenho interesse no anúncio:\n🚲 ${title}\n💰 ${price}\n🔗 ${pageUrl}\n\nAinda está disponível?`
      );
      window.open(
        `https://wa.me/55${encodeURIComponent(data.whatsapp)}?text=${msg}`,
        "_blank",
        "noopener,noreferrer"
      );
    } catch {
      // silent — the main ContactButton above handles full error state
    } finally {
      setLoading(false);
    }
  }

  async function openCall() {
    setLoading(true);
    try {
      const data = await fetchContact();
      window.location.href = `tel:+55${data.whatsapp}`;
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  const showCall = contact?.acceptsCall ?? acceptsCall;

  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 shadow-[0_-4px_12px_rgb(0,0,0,0.06)]">
      <div className="flex items-center gap-2 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-slate-400 leading-none mb-0.5 uppercase tracking-wide">Preço</p>
          <p className="text-base font-black text-[#1E3A5F] leading-none truncate">{price}</p>
        </div>
        {showCall && (
          <button
            onClick={openCall}
            disabled={loading}
            className="flex-shrink-0 flex items-center gap-1.5 border border-slate-200 bg-white text-slate-600 font-semibold text-sm px-3 h-11 rounded-xl disabled:opacity-70 transition-colors"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
            </svg>
            Ligar
          </button>
        )}
        <button
          onClick={openWhatsApp}
          disabled={loading}
          className="flex-shrink-0 flex items-center gap-2 bg-[#25d366] text-white font-bold text-sm px-5 h-11 rounded-xl disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <svg className="w-4 h-4 fill-current flex-shrink-0" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.116 1.522 5.846L0 24l6.335-1.502A11.933 11.933 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.806 9.806 0 01-5.001-1.368l-.36-.213-3.757.89.952-3.663-.234-.376A9.818 9.818 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182S21.818 6.58 21.818 12 17.42 21.818 12 21.818z" />
            </svg>
          )}
          WhatsApp
        </button>
      </div>
    </div>
  );
}
