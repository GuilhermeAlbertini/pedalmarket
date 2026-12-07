import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      <p className="text-8xl sm:text-9xl font-black text-[#F97316] leading-none mb-4 select-none">
        404
      </p>
      <h1 className="text-2xl sm:text-3xl font-black mb-3 text-[#0F172A]">
        Página não encontrada
      </h1>
      <p className="text-slate-500 text-sm sm:text-base mb-8 max-w-sm">
        A página que você está procurando não existe ou foi removida. Mas tem
        muitas bikes esperando por você!
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/"
          className="bg-[#F97316] text-white font-bold text-base h-12 flex items-center justify-center px-8 rounded-xl hover:bg-[#EA6C04] transition-colors"
        >
          Voltar para a home
        </Link>
        <Link
          href="/anuncios"
          className="border border-slate-200 text-[#0F172A] font-semibold text-base h-12 flex items-center justify-center px-8 rounded-xl hover:bg-slate-50 transition-colors"
        >
          Ver anúncios
        </Link>
      </div>
    </div>
  );
}
