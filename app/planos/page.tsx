import Link from "next/link";
import { plans } from "@/lib/data/plans";
import type { Plan } from "@/types";

function CheckIcon() {
  return (
    <svg
      className="w-4 h-4 text-[#C2600A] flex-shrink-0 mt-0.5"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const isFree = plan.priceCents === 0;
  const isStore = plan.slug === "store";

  const priceFormatted = isFree
    ? "Grátis"
    : (plan.priceCents / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });

  return (
    <div
      className={`relative flex flex-col rounded-2xl p-6 ${
        plan.recommended
          ? "bg-white border-2 border-[#F97316] shadow-xl shadow-orange-100"
          : "bg-white border border-slate-200"
      }`}
    >
      {plan.recommended && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#F97316] text-white text-xs font-black px-4 py-1 rounded-full uppercase tracking-widest whitespace-nowrap">
          Mais popular
        </span>
      )}

      <div className="mb-5">
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-lg font-black text-[#0F172A]">{plan.name}</h2>
          {isStore && (
            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
              Loja
            </span>
          )}
          {plan.recommended && (
            <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
              Destaque
            </span>
          )}
        </div>

        <div className="flex items-end gap-1">
          <span className="text-4xl font-black text-[#1E3A5F]">
            {priceFormatted}
          </span>
          {!isFree && (
            <span className="text-slate-500 text-sm mb-1">
              {isStore ? "/mês" : "/anúncio"}
            </span>
          )}
        </div>

        <p className="text-slate-500 text-sm mt-2">
          {isFree && "Publique sem custo e valide seu interesse."}
          {plan.slug === "featured" &&
            "Apareça na frente. Venda mais rápido."}
          {isStore &&
            "Para quem vende com frequência. Anúncios ilimitados."}
        </p>
      </div>

      <ul className="flex flex-col gap-2.5 mb-6 flex-1">
        {plan.perks.map((perk) => (
          <li key={perk} className="flex items-start gap-2 text-sm text-[#0F172A]">
            <CheckIcon />
            <span>{perk}</span>
          </li>
        ))}
      </ul>

      {isFree ? (
        <Link
          href="/anunciar"
          className="w-full text-center font-bold text-sm h-11 flex items-center justify-center rounded-xl border border-slate-200 text-[#0F172A] hover:bg-slate-50 transition-colors"
        >
          Anunciar gratuitamente
        </Link>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="w-full text-center font-bold text-sm h-11 flex items-center justify-center rounded-xl bg-slate-100 text-slate-400 cursor-not-allowed select-none">
            Em breve
          </div>
          <p className="text-xs text-slate-400 text-center">
            Pagamentos em desenvolvimento. Todos os anúncios são publicados no plano gratuito por enquanto.
          </p>
        </div>
      )}
    </div>
  );
}

export default function PlanosPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
      {/* Header */}
      <div className="text-center mb-12">
        <span className="inline-block bg-[#C2600A]/10 text-[#C2600A] text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-widest border border-[#C2600A]/20">
          Planos de anúncio
        </span>
        <h1 className="text-3xl sm:text-5xl font-black mb-4 text-[#0F172A]">
          Venda mais rápido com{" "}
          <span className="text-[#C2600A]">destaque</span>
        </h1>
        <p className="text-slate-500 text-base sm:text-lg max-w-xl mx-auto">
          Escolha o plano ideal para o seu perfil. Comece grátis e faça
          upgrade quando quiser.
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {plans.map((plan) => (
          <PlanCard key={plan.slug} plan={plan} />
        ))}
      </div>

      {/* FAQ rápido */}
      <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {[
          {
            q: "Posso cancelar a qualquer momento?",
            a: "Sim. O plano Loja é mensal e pode ser cancelado sem multa a qualquer momento.",
          },
          {
            q: "Como funciona o posicionamento prioritário?",
            a: "Anúncios Destaque e Loja aparecem sempre antes dos gratuitos na listagem de resultados.",
          },
          {
            q: "Quantas fotos posso adicionar?",
            a: "Gratuito: até 3 fotos. Destaque e Loja: até 10 fotos por anúncio.",
          },
          {
            q: "O contato com o comprador é pelo PedalMarket?",
            a: "Não. O contato é sempre direto pelo WhatsApp do vendedor. Sem intermediários.",
          },
        ].map(({ q, a }) => (
          <div key={q} className="rounded-xl bg-white border border-slate-200 p-5">
            <p className="font-bold text-sm mb-1.5 text-[#0F172A]">{q}</p>
            <p className="text-slate-500 text-sm leading-relaxed">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
