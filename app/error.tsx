"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center gap-6">
      <span className="text-6xl">⚠️</span>
      <div>
        <h1 className="text-2xl font-black mb-2 text-[#0F172A]">Algo deu errado</h1>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          Ocorreu um erro inesperado. Tente novamente ou volte para a página inicial.
        </p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="bg-[#F97316] text-white font-bold text-sm h-11 px-6 rounded-xl hover:bg-[#EA6C04] transition-colors"
        >
          Tentar novamente
        </button>
        <Link
          href="/"
          className="border border-slate-200 text-[#0F172A] font-semibold text-sm h-11 px-6 rounded-xl hover:bg-slate-50 transition-colors flex items-center"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
