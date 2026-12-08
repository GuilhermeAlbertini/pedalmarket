"use client";

import { useState } from "react";
import { categoryGroups } from "@/lib/data/categories";
import { BIKE_BRANDS } from "@/lib/data/brands";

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
  defaultSubcategoria?: string;
  defaultEstado?: string;
  defaultPrecoMax?: string;
  defaultMarca?: string;
  compact?: boolean;
};

export default function SearchAlertForm({
  defaultSubcategoria = "",
  defaultEstado = "",
  defaultPrecoMax = "",
  defaultMarca = "",
  compact = false,
}: Props) {
  const [email,        setEmail]        = useState("");
  const [subcategoria, setSubcategoria] = useState(defaultSubcategoria);
  const [estado,       setEstado]       = useState(defaultEstado);
  const [precoMax,     setPrecoMax]     = useState(defaultPrecoMax);
  const [marca,        setMarca]        = useState(defaultMarca);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const sel = "bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/alertas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          subcategoria: subcategoria || undefined,
          estado:       estado       || undefined,
          preco_max:    precoMax     ? Number(precoMax) : undefined,
          marca:        marca        || undefined,
        }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Erro ao criar alerta. Tente novamente.");
        setStatus("error");
      } else {
        setStatus("success");
      }
    } catch {
      setErrorMsg("Sem conexão. Tente novamente.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
        <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p className="text-sm font-bold text-emerald-700">Alerta criado!</p>
          <p className="text-sm text-emerald-600 mt-0.5">
            Verifique seu e-mail <strong>{email}</strong> e clique no link de confirmação.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {!compact && (
        <div>
          <p className="text-sm font-black text-[#0F172A] mb-0.5">Avise-me quando aparecer</p>
          <p className="text-xs text-slate-500">Receba um e-mail quando um anúncio corresponder aos seus critérios.</p>
        </div>
      )}

      {/* Filtros */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <select value={subcategoria} onChange={(e) => setSubcategoria(e.target.value)} className={sel} aria-label="Categoria">
          <option value="">Qualquer categoria</option>
          {categoryGroups[0].subcategories.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </select>

        <select value={marca} onChange={(e) => setMarca(e.target.value)} className={sel} aria-label="Marca">
          <option value="">Qualquer marca</option>
          {BIKE_BRANDS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={sel} aria-label="Estado">
          <option value="">Qualquer estado</option>
          {Object.entries(BR_STATE_NAMES).map(([sigla, nome]) => (
            <option key={sigla} value={sigla}>{nome}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Preço máximo (R$)"
          value={precoMax}
          onChange={(e) => setPrecoMax(e.target.value)}
          min={0}
          className="bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-400"
          aria-label="Preço máximo"
        />
      </div>

      {/* Email + botão */}
      <div className="flex gap-2">
        <input
          type="email"
          required
          placeholder="seu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-10 focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-400 min-w-0"
        />
        <button
          type="submit"
          disabled={status === "loading" || !email}
          className="flex-shrink-0 h-10 px-4 bg-[#F97316] text-white font-bold text-sm rounded-lg hover:bg-[#EA6C04] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {status === "loading" ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
          ) : "Criar alerta"}
        </button>
      </div>

      {status === "error" && (
        <p className="text-xs text-red-500">{errorMsg}</p>
      )}

      <p className="text-[11px] text-slate-400 leading-relaxed">
        Você receberá um e-mail de confirmação. Pode cancelar a qualquer momento.
        Seus dados são usados apenas para este alerta, conforme a{" "}
        <a href="/politica-de-privacidade" target="_blank" className="underline hover:text-slate-600">
          Política de Privacidade
        </a>.
      </p>
    </form>
  );
}
