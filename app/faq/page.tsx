import type { Metadata } from "next";
import { FaqAccordion, faqItems } from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: "Perguntas Frequentes",
  description:
    "Tire suas dúvidas sobre como o PedalMarket funciona, como anunciar sua bike e como entrar em contato com vendedores.",
};

export default function FaqPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <div className="mb-10">
        <span className="inline-block bg-[#F97316]/10 text-[#C2600A] text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-widest border border-[#F97316]/20">
          Ajuda
        </span>
        <h1 className="text-3xl sm:text-4xl font-black mb-2 text-[#0F172A]">
          Perguntas frequentes
        </h1>
        <p className="text-slate-500 text-sm sm:text-base">
          Não encontrou sua resposta?{" "}
          <a
            href="mailto:contato@pedalmarket.com.br"
            className="text-[#C2600A] hover:text-[#C2600A] transition-colors"
          >
            Fale conosco
          </a>
          .
        </p>
      </div>

      <FaqAccordion items={faqItems} />

      {/* CTA */}
      <div className="mt-12 rounded-xl border border-slate-200 bg-white p-6 text-center">
        <p className="font-bold mb-1 text-[#0F172A]">Ainda tem dúvidas?</p>
        <p className="text-slate-500 text-sm mb-4">
          Nossa equipe responde por e-mail em até 2 dias úteis.
        </p>
        <a
          href="mailto:contato@pedalmarket.com.br"
          className="inline-flex items-center justify-center bg-[#F97316] text-white font-bold text-sm h-10 px-6 rounded-xl hover:bg-[#EA6C04] transition-colors"
        >
          Enviar mensagem
        </a>
      </div>
    </div>
  );
}
