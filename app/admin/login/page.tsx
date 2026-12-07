"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (data.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        setError(data.error ?? "PIN incorreto");
        setPin("");
        inputRef.current?.focus();
      }
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
      <div className="w-full max-w-xs bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="text-center mb-6">
          <span className="text-3xl mb-3 block">🔐</span>
          <h1 className="text-xl font-black mb-1 text-[#0F172A]">Área administrativa</h1>
          <p className="text-sm text-slate-500">Acesso restrito — somente para dev</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            ref={inputRef}
            type="password"
            value={pin}
            onChange={(e) => { setPin(e.target.value); setError(""); }}
            className={`w-full bg-slate-50 border text-[#0F172A] text-center text-xl tracking-[0.5em] h-12 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] transition-colors ${
              error ? "border-red-400" : "border-slate-200 focus:border-[#F97316]"
            }`}
            placeholder="••••"
            maxLength={8}
            autoComplete="current-password"
            disabled={loading}
          />
          {error && <p className="text-xs text-red-500 text-center">{error}</p>}
          <button
            type="submit"
            disabled={loading || pin.length === 0}
            className="w-full h-11 bg-[#F97316] text-white font-bold text-sm rounded-xl hover:bg-[#EA6C04] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Verificando..." : "Entrar"}
          </button>
        </form>
        <p className="text-[10px] text-slate-400 text-center mt-4">
          PIN configurado via variável de ambiente ADMIN_PIN
        </p>
      </div>
    </div>
  );
}
