"use client";

import { useState } from "react";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import { listings } from "@/lib/data/listings";
import {
  getRecommendation,
  filterListings,
} from "@/lib/recommendation";
import type { UseCase, BudgetRange, Experience, WizardInput } from "@/lib/recommendation";

// ── Step data ────────────────────────────────────────────────────────────────

const USE_CASES: { value: UseCase; label: string; description: string; icon: string }[] = [
  { value: "lazer_fitness",    label: "Lazer / Fitness",     description: "Pedalar nos fins de semana, parques e ciclovias.", icon: "🌿" },
  { value: "treino_serio",     label: "Treino sério",        description: "Planilha de treinos, grupos e gran fondos.",       icon: "📈" },
  { value: "competicao_road",  label: "Competição (Road)",   description: "Corridas, crits e eventos federados.",             icon: "🏆" },
  { value: "triathlon_tt",     label: "Triathlon / TT",      description: "Provas de triathlon, Ironman e contrarrelógio.",  icon: "⏱️" },
  { value: "trilha_mtb",       label: "Trilha / MTB",        description: "Trilhas, enduro e mountain bike.",                icon: "⛰️" },
  { value: "aventura_gravel",  label: "Aventura Gravel",     description: "Estradas de terra, audax e viagens longas.",      icon: "🪨" },
  { value: "cidade_urbana",    label: "Uso na cidade",       description: "Commute diário, ciclovias e uso urbano.",         icon: "🏙️" },
];

const BUDGETS: { value: BudgetRange; label: string; sublabel: string }[] = [
  { value: "ate_3k",    label: "Até R$ 3.000",          sublabel: "Entrada / usada" },
  { value: "3k_6k",    label: "R$ 3.000 – 6.000",      sublabel: "Intermediário" },
  { value: "6k_12k",   label: "R$ 6.000 – 12.000",     sublabel: "Avançado" },
  { value: "acima_12k", label: "Acima de R$ 12.000",   sublabel: "Alto desempenho" },
];

const HEIGHT_RANGES: { value: number; label: string }[] = [
  { value: 156, label: "Menos de 160 cm" },
  { value: 164, label: "160 a 170 cm" },
  { value: 175, label: "170 a 180 cm" },
  { value: 185, label: "180 a 190 cm" },
  { value: 193, label: "190 cm ou mais" },
];

const EXPERIENCES: { value: Experience; label: string; description: string; icon: string }[] = [
  { value: "iniciante",  label: "Estou começando agora",   description: "Nunca pedalei com frequência ou estou voltando.",  icon: "🌱" },
  { value: "ja_pedalo",  label: "Já pedalo, quero evoluir", description: "Tenho experiência e quero um equipamento melhor.", icon: "🚀" },
];

// ── Progress bar ─────────────────────────────────────────────────────────────

type NumericStep = 1 | 2 | 3 | 4;

function StepProgress({ current }: { current: NumericStep }) {
  const steps = [
    { n: 1 as NumericStep, label: "Uso" },
    { n: 2 as NumericStep, label: "Orçamento" },
    { n: 3 as NumericStep, label: "Altura" },
    { n: 4 as NumericStep, label: "Experiência" },
  ];
  return (
    <div className="flex items-center gap-1 mb-8 sm:mb-10">
      {steps.map(({ n, label }, i) => {
        const done = current > n;
        const active = current === n;
        return (
          <div key={n} className="flex items-center gap-1 flex-1">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-colors ${
                  done
                    ? "bg-[#F97316] text-white"
                    : active
                    ? "bg-[#C2600A]/15 text-[#C2600A] border-2 border-[#C2600A]"
                    : "bg-slate-100 text-slate-400"
                }`}
              >
                {done ? (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  n
                )}
              </div>
              <span
                className={`text-[10px] font-semibold hidden sm:block ${
                  active ? "text-[#C2600A]" : done ? "text-[#0F172A]" : "text-slate-400"
                }`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`h-px flex-1 mb-5 sm:mb-0 mx-1 transition-colors ${
                  current > n ? "bg-[#F97316]/40" : "bg-slate-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Generic option card ───────────────────────────────────────────────────────

function OptionCard({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-xl p-4 border-2 transition-all ${
        selected
          ? "border-[#F97316] bg-[#F97316]/5"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

// ── Disclaimer ───────────────────────────────────────────────────────────────

function Disclaimer() {
  return (
    <div className="flex gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50 text-sm">
      <span className="text-amber-600 flex-shrink-0 mt-0.5">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </span>
      <div className="text-slate-600 leading-relaxed">
        <p className="font-semibold text-amber-700 mb-1">Importante antes de comprar</p>
        <p>
          Este é um <strong className="text-[#0F172A]">guia inicial</strong> baseado nas informações
          fornecidas, não uma recomendação definitiva. Sempre que possível,{" "}
          <strong className="text-[#0F172A]">faça um test ride</strong> e consulte uma{" "}
          <strong className="text-[#0F172A]">loja especializada</strong> antes de comprar — especialmente
          para ajuste de tamanho (bike fit). O PedalMarket não se responsabiliza pela adequação da bike
          recomendada às suas necessidades específicas.
        </p>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function EncontreSuaBikePage() {
  const [step, setStep] = useState<NumericStep | "result">(1);
  const [useCase, setUseCase] = useState<UseCase | null>(null);
  const [budget, setBudget] = useState<BudgetRange | null>(null);
  const [heightCm, setHeightCm] = useState<number | null>(null);
  const [experience, setExperience] = useState<Experience | null>(null);
  function reset() {
    setStep(1);
    setUseCase(null);
    setBudget(null);
    setHeightCm(null);
    setExperience(null);
  }

  // ── Result ──────────────────────────────────────────────────────────────────
  if (step === "result" && useCase && budget && heightCm && experience) {
    const input: WizardInput = { useCase, budget, heightCm, experience };
    const rec = getRecommendation(input);
    const matches = filterListings(listings, rec);

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={reset}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#1E3A5F] transition-colors mb-6"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Refazer o guia
          </button>
          <h1 className="text-2xl sm:text-3xl font-black mb-1 text-[#0F172A]">Seu perfil de bike</h1>
          <p className="text-slate-500 text-sm">{rec.summary}</p>
        </div>

        {/* Recommendation card */}
        <div className="rounded-2xl border-2 border-[#F97316]/30 bg-white p-5 sm:p-6 mb-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-[#F97316]" />
            <h2 className="font-black text-[#C2600A] text-sm uppercase tracking-widest">
              Perfil recomendado
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Categoria</span>
              <span className="text-[#0F172A] font-bold">{rec.categoryName}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Material do quadro</span>
              <span className="text-[#0F172A] font-bold">{rec.frameMaterial}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Tamanho de quadro sugerido</span>
              <span className="text-[#0F172A] font-bold">{rec.frameSizeRange}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Grupo / Câmbio sugerido</span>
              <span className="text-[#0F172A] font-bold">{rec.groupset}</span>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mb-8">
          <Disclaimer />
        </div>

        {/* Matching listings */}
        <div>
          <h2 className="text-xl font-black mb-1 text-[#0F172A]">
            {matches.length > 0 ? "Bikes disponíveis para você" : "Nenhuma bike compatível no momento"}
          </h2>
          <p className="text-slate-500 text-sm mb-5">
            {matches.length > 0
              ? `${matches.length} ${matches.length === 1 ? "anúncio" : "anúncios"} compatível${matches.length === 1 ? "" : "s"} com seu perfil.`
              : "Ainda não temos anúncios que correspondam exatamente ao seu perfil."}
          </p>

          {matches.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {matches.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-14 gap-5 text-center">
              <span className="text-6xl">🔍</span>
              <div className="max-w-xs">
                <p className="font-bold text-base mb-1 text-[#0F172A]">Ainda não temos uma bike assim</p>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Novos anúncios surgem todo dia. Você pode salvar seu perfil e
                  ser avisado quando aparecer uma bike compatível.
                </p>
              </div>
              <Link
                href="/anuncios"
                className="bg-[#F97316] text-white font-bold text-sm h-11 px-6 rounded-xl hover:bg-[#EA6C04] transition-colors flex items-center justify-center"
              >
                Ver todos os anúncios disponíveis
              </Link>
              <p className="text-xs text-slate-400">Novos anúncios surgem diariamente</p>
              <Link
                href="/anuncios"
                className="text-sm text-slate-400 hover:text-[#0F172A] underline transition-colors"
              >
                Ver todos os anúncios
              </Link>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Wizard ──────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Header */}
      <div className="mb-8">
        <span className="inline-block bg-[#C2600A]/10 text-[#C2600A] text-xs font-semibold px-3 py-1 rounded-full mb-4 uppercase tracking-widest border border-[#C2600A]/20">
          Guia de compra
        </span>
        <h1 className="text-2xl sm:text-3xl font-black mb-1 text-[#0F172A]">Encontre sua primeira bike</h1>
        <p className="text-slate-500 text-sm">
          Responda 4 perguntas rápidas e receba uma recomendação personalizada.
        </p>
      </div>

      <StepProgress current={step as NumericStep} />

      {/* Step 1 — Use case */}
      {step === 1 && (
        <div>
          <p className="text-lg sm:text-xl font-black mb-1 text-[#0F172A]">Para que você vai usar?</p>
          <p className="text-slate-500 text-sm mb-5">Escolha a opção que melhor descreve seu objetivo.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {USE_CASES.map((uc) => (
              <OptionCard
                key={uc.value}
                selected={useCase === uc.value}
                onClick={() => {
                  setUseCase(uc.value);
                  setStep(2);
                }}
              >
                <span className="text-2xl mb-2 block">{uc.icon}</span>
                <p className="font-bold text-[#0F172A] mb-0.5">{uc.label}</p>
                <p className="text-xs text-slate-500 leading-snug">{uc.description}</p>
              </OptionCard>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 — Budget */}
      {step === 2 && (
        <div>
          <p className="text-lg sm:text-xl font-black mb-1 text-[#0F172A]">Qual seu orçamento?</p>
          <p className="text-slate-500 text-sm mb-5">Considere o valor total disponível para a bike.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BUDGETS.map((b) => (
              <OptionCard
                key={b.value}
                selected={budget === b.value}
                onClick={() => {
                  setBudget(b.value);
                  setStep(3);
                }}
              >
                <p className="font-black text-[#0F172A] text-base mb-0.5">{b.label}</p>
                <p className="text-xs text-slate-500">{b.sublabel}</p>
              </OptionCard>
            ))}
          </div>
          <button onClick={() => setStep(1)} className="mt-5 text-sm text-slate-500 hover:text-[#0F172A] transition-colors">
            ← Voltar
          </button>
        </div>
      )}

      {/* Step 3 — Height */}
      {step === 3 && (
        <div>
          <p className="text-lg sm:text-xl font-black mb-1 text-[#0F172A]">Qual sua altura?</p>
          <p className="text-slate-500 text-sm mb-5">
            Usamos isso para sugerir o tamanho de quadro ideal. Você pode confirmar com um profissional de bike fit.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HEIGHT_RANGES.map((h) => (
              <OptionCard
                key={h.value}
                selected={heightCm === h.value}
                onClick={() => {
                  setHeightCm(h.value);
                  setStep(4);
                }}
              >
                <p className="font-bold text-[#0F172A]">{h.label}</p>
              </OptionCard>
            ))}
          </div>
          <button onClick={() => setStep(2)} className="mt-5 text-sm text-slate-500 hover:text-[#0F172A] transition-colors">
            ← Voltar
          </button>
        </div>
      )}

      {/* Step 4 — Experience */}
      {step === 4 && (
        <div>
          <p className="text-lg sm:text-xl font-black mb-1 text-[#0F172A]">Você já pedala ou está começando?</p>
          <p className="text-slate-500 text-sm mb-5">Isso ajuda a calibrar a complexidade do equipamento sugerido.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EXPERIENCES.map((e) => (
              <OptionCard
                key={e.value}
                selected={experience === e.value}
                onClick={() => {
                  setExperience(e.value);
                  setStep("result");
                }}
              >
                <span className="text-2xl mb-2 block">{e.icon}</span>
                <p className="font-bold text-[#0F172A] mb-0.5">{e.label}</p>
                <p className="text-xs text-slate-500 leading-snug">{e.description}</p>
              </OptionCard>
            ))}
          </div>
          <button onClick={() => setStep(3)} className="mt-5 text-sm text-slate-500 hover:text-[#0F172A] transition-colors">
            ← Voltar
          </button>
        </div>
      )}
    </div>
  );
}
