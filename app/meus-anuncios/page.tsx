import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Meus anúncios — PedalMarket",
  robots: { index: false, follow: false },
};

export default function MeusAnunciosPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24 flex flex-col items-center text-center gap-8">
      {/* Icon */}
      <div className="w-20 h-20 rounded-2xl bg-[#1E3A5F]/8 border border-[#1E3A5F]/12 flex items-center justify-center">
        <svg className="w-9 h-9 text-[#1E3A5F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
      </div>

      {/* Text */}
      <div>
        <span className="inline-block bg-[#F97316]/10 text-[#C2600A] text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest border border-[#F97316]/20">
          Em breve
        </span>
        <h1 className="text-2xl sm:text-3xl font-black mb-3 text-[#0F172A]">
          Painel do anunciante
        </h1>
        <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-md mx-auto">
          Estamos desenvolvendo o painel de gestão de anúncios, onde você poderá
          acompanhar visualizações, editar dados e marcar bikes como vendidas.
          Para lançar com autenticação segura, é a próxima etapa da plataforma.
        </p>
      </div>

      {/* Contact for urgent removals */}
      <div className="w-full max-w-sm rounded-xl border border-amber-200 bg-amber-50 p-4 text-left">
        <p className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-1">
          Precisa remover um anúncio agora?
        </p>
        <p className="text-sm text-amber-800 leading-relaxed">
          Envie o ID do anúncio para{" "}
          <a
            href="mailto:contato@pedalmarket.com.br"
            className="font-semibold underline hover:text-amber-900 transition-colors"
          >
            contato@pedalmarket.com.br
          </a>{" "}
          e faremos a remoção em até 24h úteis.
        </p>
      </div>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
        <Link
          href="/anunciar"
          className="flex-1 inline-flex items-center justify-center bg-[#F97316] text-white font-bold text-sm h-11 rounded-xl hover:bg-[#EA6C04] transition-colors"
        >
          Publicar novo anúncio
        </Link>
        <Link
          href="/anuncios"
          className="flex-1 inline-flex items-center justify-center border border-slate-200 text-[#0F172A] font-semibold text-sm h-11 rounded-xl hover:bg-slate-50 transition-colors"
        >
          Ver anúncios
        </Link>
      </div>
    </div>
  );
}
