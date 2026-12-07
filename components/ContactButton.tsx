"use client";

import { useState, useEffect } from "react";

type Props = {
  listingId: string;
  title: string;
  price: string;
  pageUrl: string;
};

export default function ContactButton({ listingId, title, price, pageUrl }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(timer);
  }, [error]);

  async function openWhatsApp() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/listings/${listingId}/contact`, { method: "POST" });
      if (!res.ok) throw new Error("server error");
      const { whatsapp } = await res.json();
      const msg = encodeURIComponent(
        `Olá! Tenho interesse no anúncio:\n🚲 ${title}\n💰 ${price}\n🔗 ${pageUrl}\n\nAinda está disponível?`
      );
      window.open(
        `https://wa.me/55${encodeURIComponent(whatsapp)}?text=${msg}`,
        "_blank",
        "noopener,noreferrer"
      );
    } catch {
      if (!navigator.onLine) {
        setError("Você está sem conexão. Não é possível contatar o vendedor agora.");
      } else {
        setError("Não foi possível carregar o contato. Tente novamente.");
      }
    } finally {
      setLoading(false);
    }
  }

  function openShare() {
    const text = encodeURIComponent(`${title} — ${price}\nVi no PedalMarket: ${pageUrl}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-2">
        <button
          onClick={openWhatsApp}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 bg-[#25d366] text-white font-bold text-sm px-4 py-3 min-h-[44px] rounded-xl hover:bg-[#1fbd5a] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2 focus-visible:ring-offset-white transition-colors"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin flex-shrink-0" />
          ) : (
            <svg className="w-5 h-5 fill-current flex-shrink-0" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.116 1.522 5.846L0 24l6.335-1.502A11.933 11.933 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.806 9.806 0 01-5.001-1.368l-.36-.213-3.757.89.952-3.663-.234-.376A9.818 9.818 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182S21.818 6.58 21.818 12 17.42 21.818 12 21.818z" />
            </svg>
          )}
          <span className="hidden xs:inline">Conversar no</span> WhatsApp
        </button>

        <button
          onClick={openShare}
          title="Compartilhar no WhatsApp"
          className="flex items-center justify-center gap-2 border border-slate-200 bg-white text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300 text-sm font-semibold h-11 px-4 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/40 transition-colors whitespace-nowrap"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          <span className="hidden sm:inline">Compartilhar</span>
        </button>
      </div>

      {error && (
        <p className="text-red-500 text-xs mt-1">{error}</p>
      )}
    </div>
  );
}
