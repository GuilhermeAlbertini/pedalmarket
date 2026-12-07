"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const CONSENT_KEY = "pm_cookie_consent";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(CONSENT_KEY)) setVisible(true);
  }, []);

  function accept() {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice: "all", at: new Date().toISOString() }));
    setVisible(false);
  }

  function reject() {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice: "essential", at: new Date().toISOString() }));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white/97 backdrop-blur-sm shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <p className="text-xs sm:text-sm text-slate-600 flex-1 leading-relaxed">
          Usamos cookies essenciais e um Service Worker que armazena arquivos e
          páginas visitadas em cache no seu dispositivo, possibilitando o uso
          offline e melhorando o desempenho. Nenhum dado analítico de terceiros
          é coletado.{" "}
          <Link
            href="/politica-de-privacidade"
            className="text-[#C2600A] hover:text-[#C2600A] underline underline-offset-2 transition-colors"
          >
            Saiba mais
          </Link>
          .
        </p>
        <div className="flex gap-2 flex-shrink-0 self-end sm:self-auto">
          <button
            onClick={reject}
            className="text-xs font-semibold px-4 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] hover:border-slate-300 transition-colors whitespace-nowrap"
          >
            Rejeitar não essenciais
          </button>
          <button
            onClick={accept}
            className="text-xs font-semibold px-4 h-9 rounded-lg bg-[#F97316] text-white hover:bg-[#EA6C04] transition-colors"
          >
            Aceitar
          </button>
        </div>
      </div>
    </div>
  );
}
