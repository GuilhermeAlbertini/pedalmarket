import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readSubmitted } from "@/lib/store";
import { readReports } from "@/lib/reports-store";
import { readPrivacyRequests, getWorkdayDeadline } from "@/lib/privacy-requests-store";
import { getPendingFlags } from "@/lib/serial-registry";
import { readPendingPartners } from "@/lib/partners-store";
import { verifyAdminCookie } from "@/lib/admin-auth";
import { setListingStatus, deleteListingAction } from "./actions";
import { DeleteListingButton } from "./DeleteListingButton";
import { setReportStatus } from "./report-actions";
import { setPrivacyRequestStatus } from "./privacy-actions";
import { resolveSerialFlagAction } from "./serial-actions";
import { setPartnerStatusAction } from "./partner-actions";
import type { StoredListing } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const statusConfig: Record<
  StoredListing["status"],
  { label: string; className: string }
> = {
  pending: { label: "Pendente", className: "bg-amber-100 text-amber-700" },
  published: { label: "Publicado", className: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "Rejeitado", className: "bg-red-100 text-red-600" },
};

const planConfig: Record<string, { label: string; className: string }> = {
  free: { label: "Gratuito", className: "bg-slate-100 text-slate-500" },
  featured: { label: "Destaque", className: "bg-orange-100 text-orange-600" },
  store: { label: "Loja", className: "bg-amber-100 text-amber-700" },
};

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function maskPhone(phone: string) {
  if (phone.length === 11) return `${phone.slice(0, 2)} ${phone.slice(2, 7)}-****`;
  return `${phone.slice(0, 2)} ${phone.slice(2, 6)}-****`;
}

function Badge({ className, label }: { className: string; label: string }) {
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${className}`}>
      {label}
    </span>
  );
}

const reportReasonLabel: Record<string, string> = {
  produto_roubado_furtado: "Produto roubado/furtado",
  anuncio_falso: "Anúncio falso",
  preco_abusivo: "Preço abusivo",
  conteudo_inadequado: "Conteúdo inadequado",
  outro: "Outro",
};

const privacyTypeLabel: Record<string, string> = {
  access: "Acesso",
  deletion: "Exclusão",
  correction: "Correção",
  portability: "Portabilidade",
  revoke: "Revogar consentimento",
};

async function AdminContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get("pm_admin_token")?.value;
  if (!(await verifyAdminCookie(token))) redirect("/admin/login");

  const submitted = await readSubmitted();
  const reports = await readReports();
  const privacyRequests = await readPrivacyRequests();
  const serialFlags = await getPendingFlags().catch(() => []);
  const pendingPartners = await readPendingPartners().catch(() => []);

  const counts = {
    total: submitted.length,
    pending: submitted.filter((l) => l.status === "pending").length,
    published: submitted.filter((l) => l.status === "published").length,
    rejected: submitted.filter((l) => l.status === "rejected").length,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Warning */}
      <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-700">
        <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        </svg>
        <span>
          Área administrativa protegida por PIN via cookie HttpOnly. Configurar variável ADMIN_PIN antes de expor em produção.
        </span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A]">Moderação de anúncios</h1>
          <p className="text-slate-500 text-sm mt-1">
            Anúncios enviados pelo formulário /anunciar
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#1E3A5F] transition-colors"
        >
          ← Voltar ao site
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: "Total", value: counts.total, color: "text-[#0F172A]" },
          { label: "Pendentes", value: counts.pending, color: "text-amber-600" },
          { label: "Publicados", value: counts.published, color: "text-emerald-600" },
          { label: "Rejeitados", value: counts.rejected, color: "text-red-500" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className={`text-2xl sm:text-3xl font-black ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Denúncias */}
      <div className="mb-10">
        <h2 className="text-lg font-black text-[#0F172A] mb-4">
          Denúncias{" "}
          <span className="text-sm font-normal text-slate-500">
            ({reports.filter((r) => r.status === "open").length} abertas)
          </span>
        </h2>
        {reports.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center border border-slate-100 rounded-xl">
            Nenhuma denúncia recebida.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {[...reports].reverse().map((r) => {
              const isOpen = r.status === "open";
              return (
                <div
                  key={r.id}
                  className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border ${
                    isOpen ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        isOpen ? "bg-amber-100 text-amber-700" :
                        r.status === "reviewed" ? "bg-emerald-100 text-emerald-700" :
                        "bg-slate-100 text-slate-500"
                      }`}>
                        {r.status === "open" ? "Aberta" : r.status === "reviewed" ? "Revisada" : "Descartada"}
                      </span>
                      <span className="text-xs font-semibold text-slate-700">
                        {reportReasonLabel[r.reason] ?? r.reason}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono">
                      Anúncio: {r.listingId} · {new Date(r.reportedAt).toLocaleDateString("pt-BR")}
                    </p>
                    {r.detail && <p className="text-xs text-slate-600 mt-1">{r.detail}</p>}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {r.status !== "reviewed" && (
                      <form action={setReportStatus.bind(null, r.id, "reviewed")}>
                        <button className="text-xs font-semibold px-3 h-8 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors">
                          Revisada
                        </button>
                      </form>
                    )}
                    {r.status !== "dismissed" && (
                      <form action={setReportStatus.bind(null, r.id, "dismissed")}>
                        <button className="text-xs font-semibold px-3 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] transition-colors">
                          Descartar
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Denúncias de serial roubado */}
      <div className="mb-10">
        <h2 className="text-lg font-black text-[#0F172A] mb-4">
          Seriais denunciados{" "}
          <span className="text-sm font-normal text-slate-500">
            ({serialFlags.filter((f) => f.status === "pending").length} pendentes)
          </span>
        </h2>
        {serialFlags.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center border border-slate-100 rounded-xl">
            Nenhuma denúncia de serial recebida.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {serialFlags.map((f) => {
              const isPending = f.status === "pending";
              return (
                <div
                  key={f.id}
                  className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border ${
                    isPending ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        isPending ? "bg-red-100 text-red-700" :
                        f.status === "confirmed" ? "bg-emerald-100 text-emerald-700" :
                        "bg-slate-100 text-slate-500"
                      }`}>
                        {isPending ? "Pendente" : f.status === "confirmed" ? "Confirmada" : "Descartada"}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-700">{f.serial_raw ?? f.serial_norm}</span>
                      {f.report_source !== "user" && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide">
                          {f.report_source}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      {new Date(f.created_at).toLocaleDateString("pt-BR")}
                      {f.reported_by && ` · ${f.reported_by}`}
                      {f.bo_number && ` · B.O. ${f.bo_number}`}
                    </p>
                    {f.notes && <p className="text-xs text-slate-600 mt-1">{f.notes}</p>}
                    {f.status !== "pending" && f.resolved_by && (
                      <p className="text-xs text-slate-400 mt-1">
                        Resolvida por {f.resolved_by} em {f.resolved_at ? new Date(f.resolved_at).toLocaleDateString("pt-BR") : "—"}
                      </p>
                    )}
                  </div>
                  {isPending && (
                    <div className="flex gap-2 flex-shrink-0">
                      <form action={resolveSerialFlagAction.bind(null, f.id, "confirmed")}>
                        <button className="text-xs font-semibold px-3 h-8 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 transition-colors whitespace-nowrap">
                          Confirmar roubada
                        </button>
                      </form>
                      <form action={resolveSerialFlagAction.bind(null, f.id, "dismissed")}>
                        <button className="text-xs font-semibold px-3 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] transition-colors">
                          Descartar
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Lojas parceiras — fila de aprovação */}
      <div className="mb-10">
        <h2 className="text-lg font-black text-[#0F172A] mb-4">
          Lojas parceiras{" "}
          <span className="text-sm font-normal text-slate-500">
            ({pendingPartners.length} pendentes)
          </span>
        </h2>
        {pendingPartners.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center border border-slate-100 rounded-xl">
            Nenhuma loja aguardando aprovação.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {pendingPartners.map((p) => (
              <div key={p.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                      Pendente
                    </span>
                    <span className="text-sm font-bold text-[#0F172A]">{p.name}</span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {{ bike_shop: "Bike Shop", oficina: "Oficina", bike_fitter: "Bike Fitter" }[p.type]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {p.city}, {p.state} · {p.ownerEmail}
                  </p>
                  {p.services.length > 0 && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      Serviços: {p.services.join(", ")}
                    </p>
                  )}
                  {p.whatsapp && (
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">WhatsApp: {p.whatsapp}</p>
                  )}
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(p.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <form action={setPartnerStatusAction.bind(null, p.id, "active")}>
                    <button className="text-xs font-semibold px-3 h-8 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors whitespace-nowrap">
                      Aprovar
                    </button>
                  </form>
                  <form action={setPartnerStatusAction.bind(null, p.id, "suspended")}>
                    <button className="text-xs font-semibold px-3 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] transition-colors">
                      Rejeitar
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Solicitações LGPD */}
      <div className="mb-10">
        <h2 className="text-lg font-black text-[#0F172A] mb-4">
          Solicitações LGPD{" "}
          <span className="text-sm font-normal text-slate-500">
            ({privacyRequests.filter((r) => r.status === "pending").length} pendentes)
          </span>
        </h2>
        {privacyRequests.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center border border-slate-100 rounded-xl">
            Nenhuma solicitação LGPD recebida.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {[...privacyRequests].reverse().map((r) => {
              const deadline = getWorkdayDeadline(r.requestedAt);
              const isOverdue = r.status === "pending" && deadline < new Date();
              return (
                <div
                  key={r.id}
                  className={`flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border ${
                    isOverdue ? "border-red-200 bg-red-50" :
                    r.status === "pending" ? "border-amber-200 bg-amber-50" :
                    "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        isOverdue ? "bg-red-100 text-red-600" :
                        r.status === "pending" ? "bg-amber-100 text-amber-700" :
                        r.status === "completed" ? "bg-emerald-100 text-emerald-700" :
                        "bg-slate-100 text-slate-500"
                      }`}>
                        {isOverdue ? "VENCIDA" : r.status === "pending" ? "Pendente" : r.status === "completed" ? "Concluída" : "Negada"}
                      </span>
                      <span className="text-xs font-semibold text-slate-700">
                        {privacyTypeLabel[r.type] ?? r.type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {r.email} · Prazo: {deadline.toLocaleDateString("pt-BR")}
                    </p>
                    {r.detail && <p className="text-xs text-slate-600 mt-1">{r.detail}</p>}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {r.status !== "completed" && (
                      <form action={setPrivacyRequestStatus.bind(null, r.id, "completed")}>
                        <button className="text-xs font-semibold px-3 h-8 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors">
                          Concluída
                        </button>
                      </form>
                    )}
                    {r.status !== "denied" && (
                      <form action={setPrivacyRequestStatus.bind(null, r.id, "denied")}>
                        <button className="text-xs font-semibold px-3 h-8 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] transition-colors">
                          Negar
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* List */}
      {submitted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
              <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />
              </svg>
            </div>
          <div>
            <p className="font-bold text-base mb-1 text-[#0F172A]">Nenhum anúncio enviado ainda</p>
            <p className="text-slate-500 text-sm">
              Os anúncios enviados pelo formulário aparecerão aqui.
            </p>
          </div>
          <Link
            href="/anunciar"
            className="text-sm text-[#C2600A] hover:text-[#C2600A] font-semibold transition-colors"
          >
            Ir para o formulário →
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {[...submitted].reverse().map((listing) => {
            const sc = statusConfig[listing.status];
            const pc = planConfig[listing.plan] ?? { label: listing.plan, className: "bg-slate-100 text-slate-500" };

            return (
              <div
                key={listing.id}
                className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5 bg-white rounded-xl border border-slate-200"
              >
                {/* Foto */}
                <div className="relative w-full sm:w-28 sm:flex-shrink-0 aspect-[16/9] sm:aspect-auto sm:h-20 rounded-lg overflow-hidden bg-slate-100">
                  {listing.photos[0] ? (
                    <Image
                      src={listing.photos[0]}
                      alt={listing.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                      Sem foto
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#0F172A] text-sm leading-tight line-clamp-2 mb-1">
                      {listing.title}
                    </p>
                    <p className="text-[#1E3A5F] font-bold text-base mb-1">
                      {formatPrice(listing.priceCents)}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <Badge label={pc.label} className={pc.className} />
                      <Badge label={sc.label} className={sc.className} />
                      <span className="text-xs text-slate-500">
                        {listing.city} — {listing.state}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span>WhatsApp: {maskPhone(listing.whatsapp)}</span>
                      <span>{formatDate(listing.createdAt)}</span>
                      <span className="font-mono text-[10px] opacity-50">{listing.id}</span>
                    </div>
                  </div>

                  {/* Ações */}
                  <div className="flex flex-row sm:flex-col gap-2 sm:flex-shrink-0">
                    {listing.status !== "published" && (
                      <form action={setListingStatus.bind(null, listing.id, "published")}>
                        <button
                          type="submit"
                          className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors whitespace-nowrap"
                        >
                          Aprovar
                        </button>
                      </form>
                    )}
                    {listing.status !== "rejected" && (
                      <form action={setListingStatus.bind(null, listing.id, "rejected")}>
                        <button
                          type="submit"
                          className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                        >
                          Rejeitar
                        </button>
                      </form>
                    )}
                    {listing.status !== "pending" && (
                      <form action={setListingStatus.bind(null, listing.id, "pending")}>
                        <button
                          type="submit"
                          className="text-xs font-semibold px-3 h-8 flex items-center rounded-lg border border-slate-200 text-slate-500 hover:text-[#0F172A] transition-colors"
                        >
                          Pendente
                        </button>
                      </form>
                    )}
                    <DeleteListingButton
                      action={deleteListingAction.bind(null, listing.id)}
                      title={listing.title}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  return <AdminContent />;
}
