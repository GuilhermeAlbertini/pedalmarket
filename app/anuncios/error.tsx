"use client";

import Link from "next/link";

export default function AnunciosError({ reset }: { reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center px-4">
      <span className="text-6xl">🔧</span>
      <div>
        <h2 className="text-lg font-bold mb-1 text-[#0F172A]">Erro ao carregar anúncios</h2>
        <p className="text-slate-500 text-sm max-w-xs mx-auto">
          Não foi possível carregar a listagem. Tente novamente.
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="text-sm font-semibold text-[#C2600A] hover:text-[#C2600A] transition-colors"
        >
          Tentar novamente
        </button>
        <Link href="/" className="text-sm text-slate-500 hover:text-[#0F172A] transition-colors">
          Ir ao início
        </Link>
      </div>
    </div>
  );
}
