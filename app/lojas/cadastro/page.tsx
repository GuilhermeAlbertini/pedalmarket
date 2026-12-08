"use client";

import { useState } from "react";
import Link from "next/link";

const BR_STATES = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA",
  "MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN",
  "RS","RO","RR","SC","SP","SE","TO",
];

const AVAILABLE_SERVICES = [
  "Revisão geral",
  "Bike Fit",
  "Venda de bikes",
  "Troca de componentes",
  "Mecânica rápida",
  "Conserto de pneus",
  "Ajuste de câmbio",
  "Limpeza e lubrificação",
];

type FormState = {
  name: string;
  type: string;
  city: string;
  state: string;
  whatsapp: string;
  website: string;
  description: string;
  services: string[];
  email: string;
};

const EMPTY: FormState = {
  name: "", type: "", city: "", state: "",
  whatsapp: "", website: "", description: "", services: [], email: "",
};

export default function CadastroLojaPage() {
  const [fields, setFields] = useState<FormState>(EMPTY);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function toggleService(s: string) {
    setFields((f) => ({
      ...f,
      services: f.services.includes(s)
        ? f.services.filter((x) => x !== s)
        : [...f.services, s],
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fields.name || !fields.type || !fields.city || !fields.state || !fields.whatsapp || !fields.email || fields.services.length === 0) {
      setErrorMsg("Preencha todos os campos obrigatórios.");
      return;
    }
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/lojas/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Erro ao enviar. Tente novamente.");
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
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-16 flex flex-col items-center text-center gap-6">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center">
          <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h1 className="text-2xl font-black text-[#0F172A] mb-2">Cadastro enviado!</h1>
          <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
            Nossa equipe analisará seu cadastro em até 48h. Você receberá um e-mail de confirmação.
          </p>
        </div>
        <Link
          href="/lojas"
          className="h-11 px-6 bg-[#1E3A5F] text-white text-sm font-bold rounded-xl hover:bg-[#162D4A] transition-colors"
        >
          Ver diretório de lojas
        </Link>
      </div>
    );
  }

  const inputCls = "w-full bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-400";
  const labelCls = "block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Link
        href="/lojas"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#1E3A5F] transition-colors mb-6"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Voltar
      </Link>

      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] mb-2">
          Cadastre sua loja — é grátis
        </h1>
        <p className="text-slate-500 text-sm leading-relaxed">
          Apareça para ciclistas que acabaram de comprar uma bike na sua cidade.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Sobre sua loja */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <h2 className="text-sm font-black text-[#0F172A] border-b border-slate-200 pb-3 mb-5 uppercase tracking-wide">
            Sobre sua loja
          </h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className={labelCls}>Nome da loja *</label>
              <input
                type="text"
                value={fields.name}
                onChange={(e) => setFields((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ex: Trek São Paulo"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className={labelCls}>Tipo *</label>
              <select
                value={fields.type}
                onChange={(e) => setFields((f) => ({ ...f, type: e.target.value }))}
                className={inputCls}
                required
              >
                <option value="">Selecione</option>
                <option value="bike_shop">Bike Shop</option>
                <option value="oficina">Oficina</option>
                <option value="bike_fitter">Bike Fitter</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Cidade *</label>
                <input
                  type="text"
                  value={fields.city}
                  onChange={(e) => setFields((f) => ({ ...f, city: e.target.value }))}
                  placeholder="Ex: São Paulo"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Estado *</label>
                <select
                  value={fields.state}
                  onChange={(e) => setFields((f) => ({ ...f, state: e.target.value }))}
                  className={inputCls}
                  required
                >
                  <option value="">Selecione</option>
                  {BR_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className={labelCls}>Descrição (opcional)</label>
              <textarea
                value={fields.description}
                onChange={(e) => setFields((f) => ({ ...f, description: e.target.value }))}
                placeholder="Conte um pouco sobre sua loja, diferenciais, anos de experiência..."
                rows={3}
                maxLength={500}
                className="w-full bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#F97316] transition-colors resize-none placeholder:text-slate-400"
              />
            </div>
          </div>
        </section>

        {/* Contato */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <h2 className="text-sm font-black text-[#0F172A] border-b border-slate-200 pb-3 mb-5 uppercase tracking-wide">
            Contato
          </h2>
          <div className="flex flex-col gap-4">
            <div>
              <label className={labelCls}>WhatsApp da loja (somente números) *</label>
              <input
                type="tel"
                value={fields.whatsapp}
                onChange={(e) => setFields((f) => ({ ...f, whatsapp: e.target.value.replace(/\D/g, "") }))}
                placeholder="Ex: 11999990001"
                inputMode="tel"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Instagram ou site (opcional)</label>
              <input
                type="text"
                value={fields.website}
                onChange={(e) => setFields((f) => ({ ...f, website: e.target.value }))}
                placeholder="https://..."
                className={inputCls}
              />
            </div>
          </div>
        </section>

        {/* Serviços */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <h2 className="text-sm font-black text-[#0F172A] border-b border-slate-200 pb-3 mb-5 uppercase tracking-wide">
            Serviços oferecidos *
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {AVAILABLE_SERVICES.map((s) => (
              <label
                key={s}
                className="flex items-center gap-3 cursor-pointer p-2.5 rounded-lg hover:bg-slate-50 transition-colors min-h-[44px]"
              >
                <input
                  type="checkbox"
                  checked={fields.services.includes(s)}
                  onChange={() => toggleService(s)}
                  className="h-5 w-5 rounded border-slate-300 accent-[#F97316] flex-shrink-0"
                />
                <span className="text-sm text-slate-700">{s}</span>
              </label>
            ))}
          </div>
          {fields.services.length === 0 && (
            <p className="text-xs text-red-500 mt-2">Selecione ao menos um serviço</p>
          )}
        </section>

        {/* E-mail */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <h2 className="text-sm font-black text-[#0F172A] border-b border-slate-200 pb-3 mb-5 uppercase tracking-wide">
            Seu e-mail (para confirmação)
          </h2>
          <input
            type="email"
            value={fields.email}
            onChange={(e) => setFields((f) => ({ ...f, email: e.target.value }))}
            placeholder="seu@email.com"
            className={inputCls}
            required
          />
        </section>

        {errorMsg && (
          <p className="text-sm text-red-500 px-1">{errorMsg}</p>
        )}

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full h-12 bg-[#F97316] text-white font-black text-base rounded-xl hover:bg-[#EA6C04] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {status === "loading" ? (
            <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : "Cadastrar gratuitamente"}
        </button>

        <p className="text-[11px] text-slate-400 text-center leading-relaxed">
          Planos pagos disponíveis após aprovação — a partir de R$ 89/mês.
          Seus dados são usados apenas para gerenciar o perfil da sua loja.
        </p>
      </form>
    </div>
  );
}
