"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const BR_STATE_NAMES: Record<string, string> = {
  AC: "Acre", AL: "Alagoas", AP: "Amapá", AM: "Amazonas",
  BA: "Bahia", CE: "Ceará", DF: "Distrito Federal", ES: "Espírito Santo",
  GO: "Goiás", MA: "Maranhão", MT: "Mato Grosso", MS: "Mato Grosso do Sul",
  MG: "Minas Gerais", PA: "Pará", PB: "Paraíba", PR: "Paraná",
  PE: "Pernambuco", PI: "Piauí", RJ: "Rio de Janeiro", RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul", RO: "Rondônia", RR: "Roraima", SC: "Santa Catarina",
  SP: "São Paulo", SE: "Sergipe", TO: "Tocantins",
};

type Props = {
  states: string[];
  brands?: string[];
  hideClear?: boolean;
  buffered?: boolean;
  onCommit?: (params: URLSearchParams) => void;
};

const FRAME_SIZES = [
  "XS","S","M","M/L","L","XL","XXL",
  "44","46","48","50","52","54","56","58","60","62",
];

const PRICE_PRESETS = [
  { label: "Até R$1k",  precoMin: "",     precoMax: "1000" },
  { label: "R$1–3k",   precoMin: "1000", precoMax: "3000" },
  { label: "R$3–8k",   precoMin: "3000", precoMax: "8000" },
  { label: "+R$8k",    precoMin: "8000", precoMax: ""     },
];

function Divider({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 pt-5 pb-2.5 first:pt-0">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap leading-none">
        {title}
      </span>
      <div className="flex-1 h-px bg-slate-100" />
    </div>
  );
}

export default function FilterSidebar({ states, brands = [], hideClear = false, buffered = false, onCommit }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // When buffered, maintain a local copy of params; otherwise always null.
  const [localParams, setLocalParams] = useState<URLSearchParams | null>(
    buffered ? new URLSearchParams(searchParams.toString()) : null
  );

  // The active params source: local buffer when buffered, URL otherwise.
  const activeParams = buffered && localParams ? localParams : searchParams;

  function applyChange(next: URLSearchParams) {
    if (buffered) {
      setLocalParams(new URLSearchParams(next.toString()));
    } else {
      router.push(`/anuncios?${next.toString()}`);
    }
  }

  function update(key: string, value: string) {
    const p = new URLSearchParams(activeParams.toString());
    if (value) p.set(key, value); else p.delete(key);
    p.delete("page");
    applyChange(p);
  }

  function multi(pairs: [string, string][]) {
    const p = new URLSearchParams(activeParams.toString());
    for (const [k, v] of pairs) { if (v) p.set(k, v); else p.delete(k); }
    p.delete("page");
    applyChange(p);
  }

  function toggle(key: string, value: string) {
    const p = new URLSearchParams(activeParams.toString());
    const cur = p.getAll(key);
    p.delete(key);
    if (cur.includes(value)) {
      cur.filter((v) => v !== value).forEach((v) => p.append(key, v));
    } else {
      cur.forEach((v) => p.append(key, v));
      p.append(key, value);
    }
    p.delete("page");
    applyChange(p);
  }

  function clear() {
    const p = new URLSearchParams();
    const ord = activeParams.get("ordem");
    if (ord) p.set("ordem", ord);
    applyChange(p);
  }

  function handleCommit() {
    if (buffered && localParams && onCommit) {
      onCommit(localParams);
    }
  }

  function presetActive(preset: (typeof PRICE_PRESETS)[number]) {
    return (
      (activeParams.get("precoMin") ?? "") === preset.precoMin &&
      (activeParams.get("precoMax") ?? "") === preset.precoMax
    );
  }

  const hasFilters =
    ["categoria","estado","tamanho","precoMin","precoMax","busca",
     "marca","anoMin","anoMax","condicao","material","freio","aro","suspensao",
     "tier","velocidades","aceita_troca","negociavel"]
      .some((k) => activeParams.has(k));

  const sel =
    "bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-9 w-full " +
    "focus:border-[#F97316] focus:outline-none transition-colors";

  function Check({ k, v, label }: { k: string; v: string; label: string }) {
    const checked = activeParams.getAll(k).includes(v);
    return (
      <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none hover:text-[#0F172A] transition-colors">
        <input
          type="checkbox"
          checked={checked}
          onChange={() => toggle(k, v)}
          className="h-3.5 w-3.5 flex-shrink-0 rounded border-slate-300 accent-[#F97316]"
        />
        {label}
      </label>
    );
  }

  function SpeedChip({ v }: { v: string }) {
    const checked = activeParams.getAll("velocidades").includes(v);
    return (
      <label
        className={`flex items-center justify-center p-1.5 rounded-lg border text-xs font-semibold cursor-pointer select-none transition-colors ${
          checked
            ? "border-[#F97316] bg-orange-50 text-[#C2600A]"
            : "border-slate-100 text-slate-500 hover:border-slate-200"
        }`}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={() => toggle("velocidades", v)}
          className="sr-only"
        />
        {v}v
      </label>
    );
  }

  function SizeChip({ size }: { size: string }) {
    const checked = activeParams.getAll("tamanho").includes(size);
    return (
      <label
        className={`flex items-center justify-center py-1 px-0.5 rounded-lg border text-xs font-medium cursor-pointer select-none transition-colors ${
          checked
            ? "border-[#F97316] bg-orange-50 text-[#C2600A]"
            : "border-slate-100 text-slate-500 hover:border-slate-200"
        }`}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={() => toggle("tamanho", size)}
          className="sr-only"
        />
        {size}
      </label>
    );
  }

  return (
    <div className="text-sm">

      {/* Preço */}
      <Divider title="Preço" />
      <div className="flex flex-wrap gap-1.5 mb-2.5">
        {PRICE_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => multi([["precoMin", p.precoMin], ["precoMax", p.precoMax]])}
            className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
              presetActive(p)
                ? "bg-[#F97316] text-white border-[#F97316]"
                : "border-slate-200 bg-white text-slate-500 hover:border-[#F97316] hover:text-[#C2600A]"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="number" min={0} placeholder="Mín R$"
          value={activeParams.get("precoMin") ?? ""}
          onChange={(e) => update("precoMin", e.target.value)}
          className="bg-white border border-slate-200 text-[#0F172A] text-xs rounded-lg px-2.5 h-8 w-full focus:border-[#F97316] focus:outline-none placeholder:text-slate-400 transition-colors"
        />
        <input
          type="number" min={0} placeholder="Máx R$"
          value={activeParams.get("precoMax") ?? ""}
          onChange={(e) => update("precoMax", e.target.value)}
          className="bg-white border border-slate-200 text-[#0F172A] text-xs rounded-lg px-2.5 h-8 w-full focus:border-[#F97316] focus:outline-none placeholder:text-slate-400 transition-colors"
        />
      </div>

      {/* Localização */}
      <Divider title="Localização" />
      <select value={activeParams.get("estado") ?? ""} onChange={(e) => update("estado", e.target.value)} className={sel}>
        <option value="">Todos os estados</option>
        {states.map((s) => <option key={s} value={s}>{BR_STATE_NAMES[s] ?? s}</option>)}
      </select>

      {/* Ordenação + Marca + Ano */}
      <Divider title="Busca" />
      <div className="flex flex-col gap-2">
        {brands.length > 0 && (
          <select value={activeParams.get("marca") ?? ""} onChange={(e) => update("marca", e.target.value)} className={sel}>
            <option value="">Todas as marcas</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        )}
        <select value={activeParams.get("anoMin") ?? ""} onChange={(e) => update("anoMin", e.target.value)} className={sel}>
          <option value="">Ano: a partir de</option>
          {[2026,2025,2024,2023,2022,2021,2020,2018,2016].map((y) => (
            <option key={y} value={String(y)}>{y}+</option>
          ))}
        </select>
        <select value={activeParams.get("anoMax") ?? ""} onChange={(e) => update("anoMax", e.target.value)} className={sel}>
          <option value="">Ano: até</option>
          {[2024,2023,2022,2021,2020,2018,2016,2014,2010].map((y) => (
            <option key={y} value={String(y)}>até {y}</option>
          ))}
        </select>
        <select value={activeParams.get("ordem") ?? ""} onChange={(e) => update("ordem", e.target.value)} className={sel}>
          <option value="">Destaques e recentes</option>
          <option value="recentes">Mais recentes</option>
          <option value="menor_preco">Menor preço</option>
          <option value="maior_preco">Maior preço</option>
        </select>
      </div>

      {/* Condição */}
      <Divider title="Condição" />
      <div className="flex flex-col gap-1.5">
        <Check k="condicao" v="novo"           label="Novo" />
        <Check k="condicao" v="usado_excelente" label="Seminovo" />
        <Check k="condicao" v="usado_bom"       label="Bom estado" />
        <Check k="condicao" v="usado_regular"   label="Regular" />
      </div>

      {/* Material */}
      <Divider title="Material do quadro" />
      <div className="flex flex-col gap-1.5">
        <Check k="material" v="carbono"  label="Carbono" />
        <Check k="material" v="aluminio" label="Alumínio" />
        <Check k="material" v="aco"      label="Aço" />
        <Check k="material" v="titanio"  label="Titânio" />
      </div>

      {/* Freio */}
      <Divider title="Freio" />
      <div className="flex flex-col gap-1.5">
        <Check k="freio" v="disco_hidraulico" label="Disco hidráulico" />
        <Check k="freio" v="disco_mecanico"   label="Disco mecânico" />
        <Check k="freio" v="rim_brake"        label="Rim brake" />
        <Check k="freio" v="outro"            label="Outro" />
      </div>

      {/* Aro */}
      <Divider title="Aro" />
      <div className="flex flex-col gap-1.5">
        <Check k="aro" v="700c"  label="700c (Estrada/Gravel)" />
        <Check k="aro" v="650b"  label="650b (Gravel+)" />
        <Check k="aro" v="29"    label='29" (MTB)' />
        <Check k="aro" v="27_5"  label='27.5" (MTB)' />
        <Check k="aro" v="26"    label='26"' />
        <Check k="aro" v="20"    label='20" (BMX)' />
      </div>

      {/* Suspensão */}
      <Divider title="Suspensão" />
      <div className="flex flex-col gap-1.5">
        <Check k="suspensao" v="rigida"          label="Rígida" />
        <Check k="suspensao" v="hardtail"        label="Hardtail" />
        <Check k="suspensao" v="dianteira_only"  label="Só dianteira" />
        <Check k="suspensao" v="full_suspension" label="Full suspension" />
      </div>

      {/* Transmissão */}
      <Divider title="Transmissão" />
      <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1.5">Nível do grupo</p>
      <div className="flex flex-col gap-1.5 mb-3.5">
        <Check k="tier" v="entry" label="Entrada" />
        <Check k="tier" v="mid"   label="Médio" />
        <Check k="tier" v="high"  label="Alto desempenho" />
        <Check k="tier" v="top"   label="Topo de linha" />
      </div>
      <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1.5">Velocidades</p>
      <div className="grid grid-cols-4 gap-1">
        {["13","12","11","10","9","8","7","1"].map((v) => <SpeedChip key={v} v={v} />)}
      </div>

      {/* Quadro */}
      <Divider title="Tamanho do quadro" />
      <div className="grid grid-cols-4 gap-1">
        {FRAME_SIZES.map((s) => <SizeChip key={s} size={s} />)}
      </div>

      {/* Negociação */}
      <Divider title="Negociação" />
      <div className="flex flex-col gap-1.5">
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none hover:text-[#0F172A] transition-colors">
          <input
            type="checkbox"
            checked={activeParams.get("aceita_troca") === "1"}
            onChange={() => update("aceita_troca", activeParams.get("aceita_troca") === "1" ? "" : "1")}
            className="h-3.5 w-3.5 flex-shrink-0 rounded border-slate-300 accent-[#F97316]"
          />
          Aceita troca
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none hover:text-[#0F172A] transition-colors">
          <input
            type="checkbox"
            checked={activeParams.get("negociavel") === "1"}
            onChange={() => update("negociavel", activeParams.get("negociavel") === "1" ? "" : "1")}
            className="h-3.5 w-3.5 flex-shrink-0 rounded border-slate-300 accent-[#F97316]"
          />
          Negociável
        </label>
      </div>

      {/* Limpar */}
      {!hideClear && hasFilters && (
        <button
          onClick={clear}
          className="mt-6 w-full h-9 text-sm text-slate-500 hover:text-[#0F172A] border border-slate-200 rounded-lg bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] transition-colors"
        >
          Limpar filtros
        </button>
      )}

      {/* Ver resultados — only shown in buffered (mobile sheet) mode */}
      {buffered && (
        <button
          onClick={handleCommit}
          className="mt-4 w-full h-11 bg-[#F97316] text-white font-bold rounded-xl hover:bg-[#EA6C04] transition-colors text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
        >
          Ver resultados
        </button>
      )}
    </div>
  );
}
