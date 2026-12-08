"use client";

import { useState, useEffect } from "react";

type Props = {
  listingId: string;
  title: string;
  price: string;
  pageUrl: string;
  hasEmail?: boolean;
  acceptsCall?: boolean;
};

type ContactData = {
  whatsapp: string;
  acceptsCall: boolean;
};

export default function ContactButton({ listingId, title, price, pageUrl, hasEmail = false, acceptsCall: acceptsCallProp = false }: Props) {
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");
  const [contact, setContact]     = useState<ContactData | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(""), 5000);
    return () => clearTimeout(t);
  }, [error]);

  async function fetchContact(): Promise<ContactData | null> {
    if (contact) return contact;
    try {
      const res = await fetch(`/api/listings/${listingId}/contact`, { method: "POST" });
      if (!res.ok) throw new Error("server error");
      const data = await res.json() as ContactData;
      setContact(data);
      return data;
    } catch {
      if (!navigator.onLine) {
        setError("Você está sem conexão. Não é possível contatar o vendedor agora.");
      } else {
        setError("Não foi possível carregar o contato. Tente novamente.");
      }
      return null;
    }
  }

  async function openWhatsApp() {
    setLoading(true);
    setError("");
    const data = await fetchContact();
    if (data) {
      const msg = encodeURIComponent(
        `Olá! Tenho interesse no anúncio:\n🚲 ${title}\n💰 ${price}\n🔗 ${pageUrl}\n\nAinda está disponível?`
      );
      window.open(`https://wa.me/55${encodeURIComponent(data.whatsapp)}?text=${msg}`, "_blank", "noopener,noreferrer");
    }
    setLoading(false);
  }

  async function openCall() {
    setLoading(true);
    setError("");
    const data = await fetchContact();
    if (data) {
      window.location.href = `tel:+55${data.whatsapp}`;
    }
    setLoading(false);
  }

  function openShare() {
    const text = encodeURIComponent(`${title} — ${price}\nVi no PedalMarket: ${pageUrl}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-col gap-1">
      {/* Linha principal: WhatsApp + Ligar + Compartilhar */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={openWhatsApp}
          disabled={loading}
          className="flex-1 flex items-center justify-center gap-2 bg-[#25d366] text-white font-bold text-sm px-4 py-3 min-h-[44px] rounded-xl hover:bg-[#1fbd5a] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366] focus-visible:ring-offset-2 transition-colors"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin flex-shrink-0" />
          ) : (
            <svg className="w-5 h-5 fill-current flex-shrink-0" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.116 1.522 5.846L0 24l6.335-1.502A11.933 11.933 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.806 9.806 0 01-5.001-1.368l-.36-.213-3.757.89.952-3.663-.234-.376A9.818 9.818 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182S21.818 6.58 21.818 12 17.42 21.818 12 21.818z" />
            </svg>
          )}
          <span className="hidden xs:inline">Conversar no</span> WhatsApp
        </button>

        <button
          onClick={openShare}
          title="Compartilhar no WhatsApp"
          className="flex items-center justify-center gap-2 border border-slate-200 bg-white text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300 text-sm font-semibold h-11 px-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]/40 transition-colors"
        >
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          <span className="hidden sm:inline">Compartilhar</span>
        </button>
      </div>

      {/* Linha secundária: Ligar e/ou E-mail — só aparecem se habilitados */}
      {((contact?.acceptsCall ?? acceptsCallProp) || hasEmail) && (
        <div className="flex gap-2">
          {(contact?.acceptsCall ?? acceptsCallProp) && (
            <button
              onClick={openCall}
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 border border-slate-200 bg-white text-slate-600 hover:text-[#1E3A5F] hover:border-slate-300 text-sm font-semibold h-10 rounded-xl transition-colors disabled:opacity-60"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
              </svg>
              Ligar
            </button>
          )}
          {hasEmail && (
            <button
              onClick={() => setEmailOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 border border-slate-200 bg-white text-slate-600 hover:text-[#1E3A5F] hover:border-slate-300 text-sm font-semibold h-10 rounded-xl transition-colors"
            >
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
              E-mail
            </button>
          )}
        </div>
      )}

      {/* Lazy-load: só descobre acceptsCall após primeiro clique WhatsApp */}
      {/* Fallback: botão Ligar aparece após fetchContact reveal acceptsCall=true */}
      {!contact?.acceptsCall && contact === null && !hasEmail && null}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}

      {/* Modal de e-mail */}
      {emailOpen && (
        <EmailModal
          listingId={listingId}
          listingTitle={title}
          onClose={() => setEmailOpen(false)}
        />
      )}
    </div>
  );
}

function EmailModal({
  listingId,
  listingTitle,
  onClose,
}: {
  listingId: string;
  listingTitle: string;
  onClose: () => void;
}) {
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus]   = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errMsg, setErrMsg]   = useState("");

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrMsg("");
    try {
      const res = await fetch(`/api/listings/${listingId}/contact-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senderName: name, senderEmail: email, message }),
      });
      const data = await res.json() as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrMsg(data.error ?? "Erro ao enviar. Tente novamente.");
        setStatus("error");
      } else {
        setStatus("done");
      }
    } catch {
      setErrMsg("Sem conexão. Tente novamente.");
      setStatus("error");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl">
        {status === "done" ? (
          <div className="flex flex-col items-center gap-4 text-center py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="font-black text-base text-[#0F172A] mb-1">Mensagem enviada!</p>
              <p className="text-sm text-slate-500">O vendedor receberá seu contato por e-mail.</p>
            </div>
            <button onClick={onClose} className="h-10 px-6 bg-[#1E3A5F] text-white text-sm font-bold rounded-xl hover:bg-[#162D4A] transition-colors">
              Fechar
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-black text-base text-[#0F172A]">Enviar e-mail ao vendedor</h2>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{listingTitle}</p>
              </div>
              <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 transition-colors">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <input
              required
              type="text"
              placeholder="Seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-200 text-sm text-[#0F172A] rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-400"
            />
            <input
              required
              type="email"
              placeholder="Seu e-mail (para o vendedor responder)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-200 text-sm text-[#0F172A] rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors placeholder:text-slate-400"
            />
            <textarea
              required
              minLength={10}
              placeholder="Olá! Tenho interesse na bike. Ainda está disponível?"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="w-full border border-slate-200 text-sm text-[#0F172A] rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#F97316] transition-colors resize-none placeholder:text-slate-400"
            />

            <p className="text-[11px] text-slate-400 -mt-2">
              Seu e-mail será compartilhado com o vendedor para que ele possa responder. O PedalMarket não armazena nem usa seu e-mail para outros fins.
            </p>

            {status === "error" && <p className="text-xs text-red-500">{errMsg}</p>}

            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="flex-1 h-11 border border-slate-200 text-sm font-semibold text-slate-600 rounded-xl hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button
                type="submit"
                disabled={status === "loading"}
                className="flex-1 h-11 bg-[#1E3A5F] text-white text-sm font-bold rounded-xl hover:bg-[#162D4A] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {status === "loading" ? (
                  <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : "Enviar mensagem"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
