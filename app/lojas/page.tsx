import type { Metadata } from "next";
import Link from "next/link";
import { getActivePartners } from "@/lib/partners-store";
import type { PartnerBusiness, PartnerType } from "@/lib/partners-store";

export const metadata: Metadata = {
  title: "Lojas e serviços de bike | PedalMarket",
  description: "Encontre oficinas, bike shops e fitters parceiros na sua cidade.",
};

export const revalidate = 300;

const typeLabel: Record<PartnerType, string> = {
  bike_shop: "Bike Shop",
  oficina: "Oficina",
  bike_fitter: "Bike Fitter",
};

const SERVICE_CHIPS_MAX = 3;

type SearchParams = Promise<{ estado?: string; cidade?: string; tipo?: string }>;

export default async function LojasPage({ searchParams }: { searchParams: SearchParams }) {
  const { estado, cidade, tipo } = await searchParams;

  const partners = await getActivePartners({
    state: estado,
    city: cidade,
    type: tipo as PartnerType | undefined,
  });

  const BR_STATES = [
    "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA",
    "MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN",
    "RS","RO","RR","SC","SP","SE","TO",
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {/* Header */}
      <div className="mb-8">
        <span className="inline-block bg-[#1E3A5F]/8 text-[#1E3A5F] text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest border border-[#1E3A5F]/12">
          Parceiros
        </span>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black mb-2 text-[#0F172A]">
              Lojas e serviços de bike
            </h1>
            <p className="text-slate-500 text-sm">
              Encontre oficinas, bike shops e fitters parceiros na sua cidade.
            </p>
          </div>
          <Link
            href="/lojas/cadastro"
            className="flex-shrink-0 h-10 px-4 bg-[#F97316] text-white text-sm font-bold rounded-xl hover:bg-[#EA6C04] transition-colors flex items-center"
          >
            Cadastrar minha loja
          </Link>
        </div>
      </div>

      {/* Filtros */}
      <form method="GET" className="flex flex-wrap gap-2 mb-6">
        <select
          name="estado"
          defaultValue={estado ?? ""}
          className="bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors"
        >
          <option value="">Todos os estados</option>
          {BR_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        <select
          name="tipo"
          defaultValue={tipo ?? ""}
          className="bg-white border border-slate-200 text-[#0F172A] text-sm rounded-lg px-3 h-11 focus:outline-none focus:border-[#F97316] transition-colors"
        >
          <option value="">Todos os tipos</option>
          <option value="bike_shop">Bike Shop</option>
          <option value="oficina">Oficina</option>
          <option value="bike_fitter">Bike Fitter</option>
        </select>

        <button
          type="submit"
          className="h-11 px-5 bg-[#1E3A5F] text-white text-sm font-bold rounded-lg hover:bg-[#162D4A] transition-colors"
        >
          Filtrar
        </button>

        {(estado || tipo) && (
          <Link
            href="/lojas"
            className="h-11 px-4 border border-slate-200 text-sm text-slate-500 rounded-lg hover:bg-slate-50 flex items-center transition-colors"
          >
            Limpar
          </Link>
        )}
      </form>

      {/* Contagem */}
      {partners.length > 0 && (
        <p className="text-sm text-slate-500 mb-4">
          {partners.length} {partners.length === 1 ? "parceiro encontrado" : "parceiros encontrados"}
        </p>
      )}

      {/* Lista */}
      {partners.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-4 text-center">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center">
            <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72L4.318 3.44A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72m-13.5 8.65h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .415.336.75.75.75z" />
            </svg>
          </div>
          <div>
            <p className="font-bold text-base mb-1 text-[#0F172A]">
              {estado ? `Nenhuma loja cadastrada em ${estado} ainda` : "Nenhum parceiro encontrado"}
            </p>
            <p className="text-slate-500 text-sm">
              Você é dono de uma loja?{" "}
              <Link href="/lojas/cadastro" className="text-[#F97316] font-semibold hover:underline">
                Cadastre gratuitamente →
              </Link>
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {partners.map((p) => <PartnerCard key={p.id} partner={p} />)}
        </div>
      )}
    </div>
  );
}

function PartnerCard({ partner: p }: { partner: PartnerBusiness }) {
  const initials = p.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const shownServices = p.services.slice(0, SERVICE_CHIPS_MAX);
  const extraServices = p.services.length - SERVICE_CHIPS_MAX;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-11 h-11 rounded-xl bg-[#1E3A5F] flex items-center justify-center text-white text-sm font-black flex-shrink-0">
          {initials}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-sm text-[#0F172A] leading-tight">{p.name}</p>
                {p.effectivePlan !== "free" && (
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wide flex-shrink-0">
                    Parceiro Verificado
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {(["bike_shop", "oficina", "bike_fitter"] as PartnerType[]).includes(p.type)
                  ? { bike_shop: "Bike Shop", oficina: "Oficina", bike_fitter: "Bike Fitter" }[p.type]
                  : p.type}{" "}
                · {p.city}, {p.state}
              </p>
            </div>
          </div>

          {/* Serviços */}
          {shownServices.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {shownServices.map((s) => (
                <span key={s} className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                  {s}
                </span>
              ))}
              {extraServices > 0 && (
                <span className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">
                  +{extraServices}
                </span>
              )}
            </div>
          )}

          {p.description && (
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">{p.description}</p>
          )}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 gap-2">
        <Link
          href={`/lojas/${p.slug}`}
          className="text-xs font-semibold text-slate-500 hover:text-[#1E3A5F] transition-colors"
        >
          Ver perfil
        </Link>
        {p.whatsapp && (
          <a
            href={`/api/parceiro/ir?to=${p.id}&source=directory`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs font-bold text-white bg-[#25d366] px-3 h-8 rounded-lg hover:bg-[#1fbd5a] transition-colors"
          >
            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.553 4.116 1.522 5.846L0 24l6.335-1.502A11.933 11.933 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.806 9.806 0 01-5.001-1.368l-.36-.213-3.757.89.952-3.663-.234-.376A9.818 9.818 0 012.182 12C2.182 6.58 6.58 2.182 12 2.182S21.818 6.58 21.818 12 17.42 21.818 12 21.818z" />
            </svg>
            Contato
          </a>
        )}
      </div>
    </div>
  );
}
