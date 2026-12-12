"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";

export default function EntrarPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("resend", { email, redirect: false });
    setLoading(false);

    if (res?.error) {
      setError("Erro ao enviar link. Tente novamente.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <main className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
        <div className="bg-[#1e293b] rounded-2xl p-8 max-w-sm w-full text-center">
          <div className="text-4xl mb-4">📬</div>
          <h1 className="text-white font-bold text-xl mb-2">Verifique seu e-mail</h1>
          <p className="text-slate-400 text-sm">
            Enviamos um link de acesso para{" "}
            <strong className="text-white">{email}</strong>. Ele expira em 24 horas.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4">
      <div className="bg-[#1e293b] rounded-2xl p-8 max-w-sm w-full">
        <h1 className="text-white font-bold text-2xl mb-1">Entrar</h1>
        <p className="text-slate-400 text-sm mb-6">Receba um link de acesso por e-mail.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block text-sm text-slate-300 mb-1.5">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2.5 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#F97316]"
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#F97316] hover:bg-[#ea6c0a] disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
          >
            {loading ? "Enviando..." : "Enviar link de acesso"}
          </button>
        </form>
      </div>
    </main>
  );
}
