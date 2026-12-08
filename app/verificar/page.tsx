"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type ResultRow = {
  id: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  city: string;
  state: string;
  condition: string;
  price_cents: number;
  created_at: string;
  status: string;
};

const condLabel: Record<string, string> = {
  novo: "Novo", usado_excelente: "Ótimo", usado_bom: "Bom", usado_regular: "Regular",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

function VerificarClient() {
  const searchParams = useSearchParams();
  const [serial, setSerial]   = useState(searchParams.get("q") ?? "");
  const [results, setResults] = useState<ResultRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [reportSerial, setReportSerial] = useState("");
  const [reportOpen, setReportOpen]     = useState(false);
  const [reportStatus, setReportStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [boNumber, setBoNumber] = useState("");
  const [reportNotes, setReportNotes] = useState("");

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = serial.trim();
    if (q.length < 3) return;
    setLoading(true);
    setError("");
    setResults(null);

    try {
      const res  = await fetch(`/api/verificar-serial?q=${encodeURIComponent(q)}`);
      const data = await res.json() as { results?: ResultRow[]; error?: string };
      if (!res.ok) { setError(data.error ?? "Erro na consulta."); }
      else { setResults(data.results ?? []); }
    } catch {
      setError("Sem conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  // Auto-search when arriving with ?q= param
  useEffect(() => {
    const q = searchParams.get("q");
    if (q && q.trim().length >= 3) {
      setSerial(q);
      setLoading(true);
      fetch(`/api/verificar-serial?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((data: { results?: ResultRow[]; error?: string }) => {
          setResults(data.results ?? []);
        })
        .catch(() => setError("Sem conexão. Tente novamente."))
        .finally(() => setLoading(false));
    }
  // only on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleReport(e: React.FormEvent) {
    e.preventDefault();
    setReportStatus("loading");
    try {
      const res = await fetch("/api/serial/denunciar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serial: reportSerial, bo_number: boNumber || undefined, notes: reportNotes || undefined }),
      });
      if (!res.ok) throw new Error();
      setReportStatus("done");
    } catch {
      setReportStatus("error");
    }
  }

  function openReport(serialValue: string) {
    setReportSerial(serialValue);
    setBoNumber("");
    setReportNotes("");
    setReportStatus("idle");
    setReportOpen(true);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <div className="mb-8">
        <span className="inline-block bg-[#1E3A5F]/8 text-[#1E3A5F] text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest border border-[#1E3A5F]/12">
          Segurança
        </span>
        <h1 className="text-2xl sm:text-3xl font-black mb-2 text-[#0F172A]">Verificar número de série</h1>
        <p className="text-slate-500 text-sm leading-relaxed">
          Consulte se uma bike já foi anunciada no PedalMarket antes de comprar.
          Todos os anunciantes declaram propriedade sob CPF — um serial que aparece
          em múltiplos anúncios de donos diferentes é sinal de alerta.
        </p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="mb-8">
        <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
          Número de série do quadro
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={serial}
            onChange={(e) => setSerial(e.target.value)}
            placeholder="Ex: WTU123456789"
            className="flex-1 bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-400"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            minLength={3}
          />
          <button
            type="submit"
            disabled={loading || serial.trim().length < 3}
            className="h-11 px-5 bg-[#1E3A5F] text-white font-bold text-sm rounded-lg hover:bg-[#162D4A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {loading ? "Consultando..." : "Verificar"}
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-1.5">
          O número de série geralmente está gravado no tubo do suporte do movimento central ou na testa do quadro.
        </p>
      </form>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600 mb-6">
          {error}
        </div>
      )}

      {/* Results */}
      {results !== null && (
        <div>
          {results.length === 0 ? (
            <div className="flex flex-col items-center py-12 gap-4 text-center">
              {/* Neutral shield — not green, to avoid false sense of security */}
              <div className="w-14 h-14 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center">
                <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-base mb-1 text-[#0F172A]">Nenhum registro encontrado</p>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
                  Este número de série não consta na nossa base. Isso não garante que a bike nunca foi roubada —
                  apenas que ela não foi anunciada aqui.
                </p>
              </div>
              <button
                onClick={() => openReport(serial.trim())}
                className="text-xs font-semibold text-slate-500 hover:text-[#1E3A5F] underline underline-offset-2 transition-colors"
              >
                Reportar como roubada mesmo assim
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2 h-2 rounded-full ${results.length > 1 ? "bg-amber-500" : "bg-emerald-500"}`} />
                <p className="text-sm font-bold text-[#0F172A]">
                  {results.length === 1
                    ? "1 registro encontrado"
                    : `${results.length} registros — atenção: serial apareceu em múltiplos anúncios`}
                </p>
              </div>

              {results.length > 1 && (
                <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700 mb-2">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  <span>
                    Este número de série apareceu em mais de um anúncio. Pode ser uma revenda legítima
                    ou um sinal de irregularidade. Peça a nota fiscal e verifique presencialmente.
                  </span>
                </div>
              )}

              {results.map((r) => {
                const price = (r.price_cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
                const isActive = r.status === "published";
                return (
                  <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <p className="font-bold text-sm text-[#0F172A] leading-tight">{r.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{r.brand} · {r.year}</p>
                      </div>
                      <span className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                        isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}>
                        {isActive ? "Ativo" : "Encerrado"}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>{r.city}, {r.state}</span>
                      <span>{condLabel[r.condition] ?? r.condition}</span>
                      <span className="font-semibold text-[#1E3A5F]">{price}</span>
                      <span>{formatDate(r.created_at)}</span>
                    </div>
                    {isActive && (
                      <Link
                        href={`/anuncios/${r.id}`}
                        className="inline-flex items-center gap-1 mt-3 text-xs font-semibold text-[#C2600A] hover:text-[#EA6C04] transition-colors"
                      >
                        Ver anúncio →
                      </Link>
                    )}
                  </div>
                );
              })}

              {/* Reportar como roubada */}
              <div className="mt-2 pt-4 border-t border-slate-200">
                <button
                  onClick={() => openReport(serial.trim())}
                  className="flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700 transition-colors"
                >
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  Reportar esta bike como roubada ou furtada
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal de denúncia */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl">
            {reportStatus === "done" ? (
              <div className="flex flex-col items-center gap-4 text-center py-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center">
                  <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-black text-base mb-1 text-[#0F172A]">Denúncia registrada</p>
                  <p className="text-sm text-slate-500">Nossa equipe analisará o caso em até 48h.</p>
                </div>
                <button
                  onClick={() => setReportOpen(false)}
                  className="h-10 px-6 bg-[#1E3A5F] text-white text-sm font-bold rounded-xl hover:bg-[#162D4A] transition-colors"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <form onSubmit={handleReport} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-black text-base text-[#0F172A]">Reportar como roubada</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Serial: <span className="font-mono font-semibold">{reportSerial}</span></p>
                  </div>
                  <button type="button" onClick={() => setReportOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-1">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Nº do boletim de ocorrência (opcional)
                  </label>
                  <input
                    type="text"
                    value={boNumber}
                    onChange={(e) => setBoNumber(e.target.value)}
                    placeholder="Ex: 1234/2024"
                    className="w-full bg-white border border-slate-200 text-sm text-[#0F172A] rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Detalhes adicionais (opcional)
                  </label>
                  <textarea
                    value={reportNotes}
                    onChange={(e) => setReportNotes(e.target.value)}
                    placeholder="Data do roubo, delegacia, outros dados relevantes..."
                    rows={3}
                    className="w-full bg-white border border-slate-200 text-sm text-[#0F172A] rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#F97316] transition-colors resize-none placeholder:text-slate-400"
                  />
                </div>

                {reportStatus === "error" && (
                  <p className="text-xs text-red-500">Erro ao enviar. Tente novamente.</p>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="flex-1 h-11 border border-slate-200 text-sm font-semibold text-slate-600 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={reportStatus === "loading"}
                    className="flex-1 h-11 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                  >
                    {reportStatus === "loading" ? (
                      <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : "Enviar denúncia"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Info box */}
      <div className="mt-10 flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600">
        <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
        <div>
          <p className="font-semibold text-[#0F172A] mb-1">Como funciona nosso registro</p>
          <p className="leading-relaxed text-xs text-slate-500">
            Todos os anúncios publicados no PedalMarket exigem número de série e declaração
            de propriedade vinculada a CPF. Esses dados ficam registrados mesmo após o encerramento
            do anúncio, criando um histórico de proveniência da bike.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VerificarPage() {
  return (
    <Suspense>
      <VerificarClient />
    </Suspense>
  );
}
