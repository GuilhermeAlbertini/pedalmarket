"use client";

import { useState } from "react";

const REASONS = [
  { value: "produto_roubado_furtado", label: "Produto roubado ou furtado" },
  { value: "anuncio_falso", label: "Anúncio falso ou enganoso" },
  { value: "preco_abusivo", label: "Preço abusivo" },
  { value: "conteudo_inadequado", label: "Conteúdo inadequado" },
  { value: "outro", label: "Outro motivo" },
] as const;

export default function ReportModal({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [detail, setDetail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [reportId, setReportId] = useState("");

  async function submit() {
    if (!reason) return;
    setState("loading");
    try {
      const res = await fetch(`/api/listings/${listingId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason, detail: detail || undefined }),
      });
      const data = await res.json();
      if (res.ok) {
        setReportId(data.reportId);
        setState("success");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  function close() {
    setOpen(false);
    setState("idle");
    setReason("");
    setDetail("");
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs text-slate-400 hover:text-slate-600 transition-colors min-h-[44px] px-2"
      >
        Reportar conteúdo inadequado
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6">
            {state === "success" ? (
              <div className="text-center py-4">
                <p className="text-lg font-bold text-[#1E3A5F] mb-2">Denúncia recebida</p>
                <p className="text-sm text-slate-600 mb-1">
                  Nossa equipe irá analisar em breve.
                </p>
                <p className="text-xs text-slate-400 font-mono">Protocolo: {reportId}</p>
                <button
                  onClick={close}
                  className="mt-5 w-full bg-[#1E3A5F] text-white min-h-[44px] py-2.5 rounded-xl text-sm font-semibold hover:bg-[#162d4a] transition-colors"
                >
                  Fechar
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-base font-bold text-[#0F172A] mb-4">
                  Reportar anúncio
                </h3>
                <div className="mb-3">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Motivo <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#F97316]"
                  >
                    <option value="">Selecione...</option>
                    {REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Detalhes (opcional)
                  </label>
                  <textarea
                    value={detail}
                    onChange={(e) => setDetail(e.target.value)}
                    maxLength={500}
                    rows={3}
                    placeholder="Descreva o problema..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F97316] resize-none"
                  />
                </div>
                {state === "error" && (
                  <p className="text-xs text-red-600 mb-3">
                    Erro ao enviar. Tente novamente.
                  </p>
                )}
                <div className="flex gap-3">
                  <button
                    onClick={close}
                    className="flex-1 border border-slate-200 text-slate-700 min-h-[44px] py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={submit}
                    disabled={!reason || state === "loading"}
                    className="flex-1 bg-[#1E3A5F] text-white min-h-[44px] py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 hover:bg-[#162d4a] transition-colors"
                  >
                    {state === "loading" ? "Enviando..." : "Enviar denúncia"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
