import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function MinhaContaPage() {
  const session = await auth();
  if (!session?.user) redirect("/entrar");

  return (
    <main className="min-h-screen bg-[#0f172a] py-16 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-white font-bold text-2xl mb-6">Minha conta</h1>

        <div className="bg-[#1e293b] rounded-2xl p-6 mb-4">
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">E-mail</p>
          <p className="text-white font-medium">{session.user.email}</p>
        </div>

        <div className="bg-[#1e293b] rounded-2xl p-6 mb-6">
          <h2 className="text-white font-semibold mb-4">Seus anúncios</h2>
          <p className="text-slate-400 text-sm">
            Em breve você poderá gerenciar seus anúncios aqui.
          </p>
        </div>

        <form action="/api/auth/signout" method="POST">
          <button
            type="submit"
            className="text-sm text-slate-400 hover:text-white transition-colors"
          >
            Sair
          </button>
        </form>
      </div>
    </main>
  );
}
