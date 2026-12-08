import Link from "next/link";
import { categoryGroups } from "@/lib/data/categories";
import { getAllListings } from "@/lib/store";
import ListingCard from "@/components/ListingCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const allListings = await getAllListings();
  const featured = allListings.filter((l) => l.plan !== "free").slice(0, 4);
  const totalListings = allListings.length;

  return (
    <>
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#1E3A5F] py-14 sm:py-24">
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 80% 50% at 50% -20%, #F97316, transparent)",
            }}
          />
          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <span className="inline-block bg-[#F97316]/15 text-[#C2600A] text-xs font-semibold px-3 py-1 rounded-full mb-5 uppercase tracking-widest border border-[#F97316]/30">
              Marketplace de ciclismo
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight mb-4 text-white">
              Compre e venda{" "}
              <span className="text-[#F97316]">bikes</span>
              <br />
              direto com quem pedala
            </h1>
            <p className="text-white/60 text-base sm:text-xl max-w-xl mx-auto mb-8">
              Road, TT, Gravel, MTB, Urbana e mais. Contato direto pelo WhatsApp.
              Sem comissão. Anuncie grátis ou destaque por R$&nbsp;29,90.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/anuncios"
                className="bg-[#F97316] text-white font-bold text-base h-12 flex items-center justify-center px-8 rounded-xl hover:bg-[#EA6C04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E3A5F] transition-colors"
              >
                Ver todos os anúncios
              </Link>
              <Link
                href="/anunciar"
                className="border border-white/25 text-white font-semibold text-base h-12 flex items-center justify-center px-8 rounded-xl hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E3A5F] transition-colors"
              >
                Anunciar meu item
              </Link>
            </div>
          </div>
        </section>

        {/* Social proof */}
        <section className="py-5 sm:py-6 border-y border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-16">
              {[
                { value: `${totalListings}+`, label: "bikes anunciadas" },
                { value: "27", label: "estados" },
                { value: "0%", label: "de comissão" },
              ].map(({ value, label }) => (
                <div key={label} className="flex flex-col items-center">
                  <span className="text-2xl sm:text-3xl font-black text-[#1E3A5F]">{value}</span>
                  <span className="text-xs text-slate-500 mt-0.5">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categorias */}
        <section className="py-10 sm:py-14 bg-[#F1F5F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h2 className="text-xl sm:text-2xl font-black mb-5 text-[#0F172A]">
              Navegar por categoria
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {categoryGroups[0].subcategories.map((sub) => (
                <Link
                  key={sub.slug}
                  href={`/categorias/${sub.slug}`}
                  className="group flex items-center justify-between p-4 sm:p-5 rounded-xl bg-white border border-slate-200 hover:border-[#F97316]/60 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] transition-all"
                >
                  <div>
                    <div className="w-5 h-0.5 bg-[#F97316] rounded-full mb-2.5" />
                    <p className="text-sm font-black text-[#0F172A] leading-snug">{sub.name}</p>
                  </div>
                  <svg
                    className="w-4 h-4 flex-shrink-0 text-slate-300 group-hover:text-[#F97316] transition-colors ml-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Anúncios em destaque — só renderiza se houver */}
        {featured.length > 0 && (
          <section className="py-10 sm:py-14 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
                    Anúncios em{" "}
                    <span className="text-[#C2600A]">destaque</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Vendedores com plano pago aparecem primeiro</p>
                </div>
                <Link
                  href="/anuncios"
                  className="text-sm text-[#C2600A] hover:text-[#EA6C04] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded"
                >
                  Ver todos →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {featured.map((listing, i) => (
                  <ListingCard key={listing.id} listing={listing} priority={i < 2} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Anúncios recentes */}
        <section className="py-10 sm:py-14 bg-[#F1F5F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl sm:text-2xl font-black text-[#0F172A]">
                Adicionados recentemente
              </h2>
              <Link
                href="/anuncios"
                className="text-sm text-[#C2600A] hover:text-[#C2600A] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded"
              >
                Ver todos →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {allListings
                .filter((l) => l.plan === "free")
                .slice(0, 8)
                .map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
            </div>
          </div>
        </section>

        {/* Guia de compra */}
        <section className="py-10 sm:py-14 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="rounded-2xl bg-[#1E3A5F] border border-[#1E3A5F] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-8">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-widest text-[#F97316] mb-1">Guia de compra</p>
                <h2 className="text-xl sm:text-2xl font-black mb-1 text-white">
                  Não sabe qual bike comprar?
                </h2>
                <p className="text-white/60 text-sm leading-relaxed">
                  Responda 4 perguntas e receba uma recomendação personalizada de categoria, tamanho e grupo — baseada no seu uso, altura e orçamento.
                </p>
              </div>
              <Link
                href="/encontre-sua-bike"
                className="flex-shrink-0 inline-flex items-center justify-center bg-[#F97316] text-white font-bold text-sm h-11 px-6 rounded-xl hover:bg-[#EA6C04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E3A5F] transition-colors whitespace-nowrap"
              >
                Use nosso guia →
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-14 sm:py-20 bg-[#F1F5F9]">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-2xl sm:text-4xl font-black mb-4 text-[#0F172A]">
              Tem um item para vender?
            </h2>
            <p className="text-slate-500 text-sm sm:text-base mb-3">
              Publique seu anúncio gratuitamente e alcance ciclistas em todo o
              Brasil. Sua bike merece um comprador que pedala.
            </p>
            <p className="text-xs text-slate-400 mb-8">
              Quer vender mais rápido?{" "}
              <Link href="/planos" className="text-[#C2600A] hover:text-[#C2600A] underline transition-colors">
                Veja os planos de destaque →
              </Link>
            </p>
            <Link
              href="/anunciar"
              className="inline-flex items-center justify-center bg-[#F97316] text-white font-bold text-base h-12 px-10 rounded-xl hover:bg-[#EA6C04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1F5F9] transition-colors"
            >
              Anunciar gratuitamente
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
