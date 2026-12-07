import Link from "next/link";
import { FaqAccordion, faqItems } from "@/components/FaqAccordion";

const steps = [
  {
    number: "01",
    title: "Publique sua bike",
    description:
      "Preencha as informações da sua bike: categoria, marca, modelo, fotos, preço e WhatsApp. O anúncio fica disponível para compradores em todo o Brasil.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Pague só pela visibilidade",
    description:
      "Escolha o plano que faz sentido para você. Pode ser grátis — ou pagar apenas para ter destaque na listagem e vender mais rápido. Sem comissão sobre a venda.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Negocie direto pelo WhatsApp",
    description:
      "O comprador entra em contato diretamente com você pelo WhatsApp. Sem chat interno, sem intermediários. A negociação e o pagamento são combinados entre as partes.",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
    ),
  },
];

const differentials = [
  {
    title: "Sem comissão",
    description:
      "Não cobramos percentual sobre a venda. O preço combinado entre comprador e vendedor é o que fica.",
  },
  {
    title: "Contato direto",
    description:
      "Nenhuma mensagem passa pelo PedalMarket. Comprador e vendedor se falam diretamente pelo WhatsApp.",
  },
  {
    title: "Anúncie grátis",
    description:
      "Qualquer ciclista pode publicar um anúncio gratuitamente. Pagar é opcional, só para ter mais visibilidade.",
  },
  {
    title: "Especializado em bikes",
    description:
      "Não somos um classificado genérico. Somos focados em bikes — com campos específicos para o que o ciclista precisa saber.",
  },
];

export default function ComoFuncionaPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 text-center bg-[#1E3A5F]">
        <div className="max-w-2xl mx-auto">
          <span className="inline-block bg-[#C2600A]/15 text-[#C2600A] text-xs font-semibold px-3 py-1 rounded-full mb-5 uppercase tracking-widest border border-[#C2600A]/30">
            Como funciona
          </span>
          <h1 className="text-3xl sm:text-5xl font-black leading-tight mb-4 text-white">
            Simples como{" "}
            <span className="text-[#F97316]">pedalar</span>
          </h1>
          <p className="text-white/60 text-base sm:text-lg">
            O PedalMarket conecta ciclistas que querem vender suas bikes com
            quem quer comprar — sem complicação e sem comissão.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-[#F1F5F9]">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {steps.map((step, i) => (
              <div
                key={step.number}
                className="relative flex flex-col gap-4 p-6 rounded-2xl bg-white border border-slate-200"
              >
                {/* Connector line — only between cards, desktop only */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-12 -right-4 w-8 h-px bg-slate-200 z-10" />
                )}
                <div className="flex items-center gap-3">
                  <span className="text-[#F97316] font-black text-3xl leading-none tabular-nums opacity-30">
                    {step.number}
                  </span>
                  <span className="text-[#F97316]">{step.icon}</span>
                </div>
                <div>
                  <h2 className="text-lg font-black mb-2 text-[#0F172A]">{step.title}</h2>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Por que PedalMarket */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-black mb-2 text-[#0F172A]">
              Por que o PedalMarket?
            </h2>
            <p className="text-slate-500 text-sm sm:text-base max-w-lg">
              Classificados genéricos não entendem de bikes. A gente sim.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {differentials.map(({ title, description }) => (
              <div
                key={title}
                className="flex gap-4 p-5 rounded-xl bg-white border border-slate-200"
              >
                <span className="text-[#C2600A] mt-0.5 flex-shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </span>
                <div>
                  <p className="font-bold text-sm mb-1 text-[#0F172A]">{title}</p>
                  <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparação */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-[#F1F5F9]">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black mb-8 text-center text-[#0F172A]">
            PedalMarket vs. outros classificados
          </h2>
          <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
            <div className="grid grid-cols-3 text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-50 border-b border-slate-200">
              <div className="p-4">Recurso</div>
              <div className="p-4 text-center text-[#C2600A]">PedalMarket</div>
              <div className="p-4 text-center">Outros</div>
            </div>
            {[
              ["Foco em bikes", true, false],
              ["Campos específicos de ciclismo", true, false],
              ["Sem comissão sobre a venda", true, false],
              ["Contato direto pelo WhatsApp", true, "varia"],
              ["Anúncio gratuito disponível", true, "varia"],
              ["Destaque pago opcional", true, true],
            ].map(([feature, pm, others]) => (
              <div
                key={String(feature)}
                className="grid grid-cols-3 text-sm border-b border-slate-100 last:border-0"
              >
                <div className="px-4 py-3.5 text-slate-600">{feature}</div>
                <div className="px-4 py-3.5 flex justify-center">
                  {pm === true ? (
                    <span className="text-[#C2600A] font-bold">✓</span>
                  ) : (
                    <span className="text-slate-400">{String(pm)}</span>
                  )}
                </div>
                <div className="px-4 py-3.5 flex justify-center">
                  {others === true ? (
                    <span className="text-[#0F172A]">✓</span>
                  ) : others === false ? (
                    <span className="text-red-400">✗</span>
                  ) : (
                    <span className="text-slate-400 text-xs">{String(others)}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-black mb-2 text-[#0F172A]">
              Perguntas frequentes
            </h2>
            <p className="text-slate-500 text-sm sm:text-base">
              Tudo o que você precisa saber antes de comprar ou vender.
            </p>
          </div>
          <FaqAccordion items={faqItems} />
          <p className="mt-5 text-center text-sm text-slate-500">
            Não encontrou sua resposta?{" "}
            <Link href="/faq" className="text-[#C2600A] hover:text-[#C2600A] transition-colors">
              Ver todas as perguntas →
            </Link>
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 bg-[#1E3A5F] text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-black mb-3 text-white">
            Pronto para começar?
          </h2>
          <p className="text-white/60 text-sm sm:text-base mb-8">
            Publique seu primeiro anúncio em menos de 5 minutos. É grátis.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/anunciar"
              className="bg-[#F97316] text-white font-bold text-base h-12 flex items-center justify-center px-8 rounded-xl hover:bg-[#EA6C04] transition-colors"
            >
              Anunciar minha bike
            </Link>
            <Link
              href="/planos"
              className="border border-white/25 text-white font-semibold text-base h-12 flex items-center justify-center px-8 rounded-xl hover:bg-white/10 transition-colors"
            >
              Ver planos
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
