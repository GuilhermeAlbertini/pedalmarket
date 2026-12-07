"use client";

import { useState } from "react";
import Link from "next/link";

const REQUEST_TYPES = [
  { value: "access", label: "Acesso aos meus dados" },
  { value: "deletion", label: "Exclusão dos meus dados" },
  { value: "correction", label: "Correção de dados incorretos" },
  { value: "portability", label: "Portabilidade dos dados" },
  { value: "revoke", label: "Revogar consentimento" },
] as const;

export default function DireitosLGPDPage() {
  const [type, setType] = useState("");
  const [email, setEmail] = useState("");
  const [detail, setDetail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [requestId, setRequestId] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!type || !email) return;
    setState("loading");
    try {
      const res = await fetch("/api/privacy-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, email, detail: detail || undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        setRequestId(data.requestId);
        setState("success");
      } else {
        setErrorMsg(data.error ?? "Erro ao enviar. Tente novamente.");
        setState("error");
      }
    } catch {
      setErrorMsg("Erro ao enviar. Tente novamente.");
      setState("error");
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Link
        href="/politica-de-privacidade"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#1E3A5F] transition-colors mb-8"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Política de Privacidade
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2 text-[#0F172A]">Seus direitos (LGPD)</h1>
        <p className="text-slate-500 text-sm leading-relaxed">
          De acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você tem
          direito de solicitar acesso, correção, exclusão e portabilidade dos seus dados,
          além de revogar consentimentos. Responderemos em até <strong>15 dias úteis</strong>.
        </p>
      </div>

      {state === "success" ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-[#0F172A] mb-2">Solicitação recebida</h2>
          <p className="text-sm text-slate-600 mb-1">
            Responderemos no e-mail informado em até 15 dias úteis.
          </p>
          <p className="text-xs text-slate-400 font-mono mt-2">Protocolo: {requestId}</p>
          <p className="text-xs text-slate-500 mt-4">
            Guarde o número de protocolo para acompanhamento.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-5">
          <div>
            <label htmlFor="req-type" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tipo de solicitação <span className="text-red-500">*</span>
            </label>
            <select
              id="req-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              required
              className="w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-lg px-3 h-11 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 transition-colors"
            >
              <option value="">Selecione...</option>
              {REQUEST_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="req-email" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Seu e-mail <span className="text-red-500">*</span>
            </label>
            <input
              id="req-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="seuemail@exemplo.com"
              className="w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-lg px-3 h-11 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 placeholder:text-slate-400 transition-colors"
            />
            <p className="text-xs text-slate-400 mt-1">
              Usaremos este e-mail para responder à sua solicitação.
            </p>
          </div>

          <div>
            <label htmlFor="req-detail" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Detalhes (opcional)
            </label>
            <textarea
              id="req-detail"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Descreva sua solicitação com mais detalhes..."
              className="w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-lg px-3 py-2.5 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 placeholder:text-slate-400 resize-none transition-colors"
            />
          </div>

          {state === "error" && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={!type || !email || state === "loading"}
            className="w-full h-11 bg-[#F97316] text-white font-bold text-sm rounded-xl hover:bg-[#EA6C04] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {state === "loading" ? "Enviando..." : "Enviar solicitação"}
          </button>
        </form>
      )}

      <p className="text-xs text-slate-400 text-center mt-6">
        Em caso de dúvidas, entre em contato:{" "}
        <a href="mailto:privacidade@pedalmarket.com.br" className="text-[#C2600A] hover:underline">
          privacidade@pedalmarket.com.br
        </a>
      </p>
    </div>
  );
}
