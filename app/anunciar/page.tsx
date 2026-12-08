"use client";

import { useState, useEffect, useRef, useCallback, useTransition, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

const Turnstile = dynamic(() => import("@marsidev/react-turnstile").then((m) => m.Turnstile), { ssr: false });
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
import { z } from "zod";
import { categoryGroups } from "@/lib/data/categories";
import { plans } from "@/lib/data/plans";
import { BIKE_BRANDS } from "@/lib/data/brands";
import { GROUPSET_GROUPS } from "@/lib/data/groupsets";
import { FRAME_SIZES } from "@/lib/data/frameSizes";
import { submitListing } from "./actions";
import PhotoUploader from "@/components/PhotoUploader";
import type { PlanSlug } from "@/types";

const BR_STATES = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA",
  "MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN",
  "RS","RO","RR","SC","SP","SE","TO",
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1979 }, (_, i) => CURRENT_YEAR - i);

const formSchema = z
  .object({
    grupoCategoria: z.string().min(1, "Selecione o tipo de item"),
    subcategoria:   z.string().min(1, "Selecione a categoria"),
    titulo:         z.string().min(5, "Mínimo de 5 caracteres").max(120, "Máximo de 120 caracteres"),
    descricao:      z.string().min(20, "Mínimo de 20 caracteres"),
    marca:          z.string().min(1, "Obrigatório"),
    marcaCustom:    z.string().optional(),
    modelo:         z.string().min(1, "Obrigatório"),
    ano:            z.string().min(1, "Selecione o ano"),
    tamanho:        z.string().optional(),
    tamanhoCustom:  z.string().optional(),
    material:       z.string().optional(),
    grupo:          z.string().optional(),
    grupoCustom:    z.string().optional(),
    rodas:          z.string().optional(),
    brakeType:      z.string().optional(),
    wheelDiameter:  z.string().optional(),
    suspensionType: z.string().optional(),
    numeroSerie:    z.string().min(3, "Mínimo 3 caracteres"),
    condicao:       z.string().min(1, "Selecione a condição"),
    preco:          z.coerce.number().positive("Deve ser maior que R$ 0").max(200000, "Valor máximo: R$ 200.000"),
    cidade:         z.string().min(1, "Obrigatório"),
    estado:         z.string().min(1, "Selecione o estado"),
    whatsapp:       z
      .string()
      .regex(/^\d{10,11}$/, "10 ou 11 dígitos com DDD")
      .refine(
        (val) => parseInt(val.slice(0, 2), 10) >= 11,
        { message: "DDD inválido" }
      )
      .refine(
        (val) => !val.split("").every((c) => c === val[0]),
        { message: "Número de WhatsApp inválido" }
      ),
    cpf:              z.string().regex(/^\d{11}$/, "CPF deve ter 11 dígitos").refine(
                        (val) => {
                          if (/^(\d)\1{10}$/.test(val)) return false;
                          let s = 0;
                          for (let i = 0; i < 9; i++) s += parseInt(val[i]) * (10 - i);
                          let r = (s * 10) % 11; if (r >= 10) r = 0;
                          if (r !== parseInt(val[9])) return false;
                          s = 0;
                          for (let i = 0; i < 10; i++) s += parseInt(val[i]) * (11 - i);
                          r = (s * 10) % 11; if (r >= 10) r = 0;
                          return r === parseInt(val[10]);
                        },
                        "CPF inválido"
                      ),
    ownershipDeclared: z.boolean().refine((v) => v === true, "Declaração obrigatória"),
    termsAccepted:    z.boolean().refine((v) => v === true, "Aceite dos termos é obrigatório"),
  })
  .superRefine((data, ctx) => {
    const needsGroupset = !["urbana", "urbana-eletrica", "mtb-eletrica"].includes(data.subcategoria);
    if (!data.tamanho?.trim())
      ctx.addIssue({ code: "custom", path: ["tamanho"], message: "Obrigatório" });
    if (!data.material?.trim())
      ctx.addIssue({ code: "custom", path: ["material"], message: "Selecione o material" });
    if (needsGroupset && !data.grupo?.trim())
      ctx.addIssue({ code: "custom", path: ["grupo"], message: "Obrigatório" });
    if (data.marca === "outra" && !data.marcaCustom?.trim())
      ctx.addIssue({ code: "custom", path: ["marcaCustom"], message: "Informe o nome da marca" });
    if (data.tamanho === "outro" && !data.tamanhoCustom?.trim())
      ctx.addIssue({ code: "custom", path: ["tamanhoCustom"], message: "Informe o tamanho do quadro" });
    if (data.grupo === "outro" && !data.grupoCustom?.trim())
      ctx.addIssue({ code: "custom", path: ["grupoCustom"], message: "Informe o grupo/câmbio" });
  });

type FormFields = {
  grupoCategoria: string; subcategoria: string;
  titulo: string; descricao: string;
  marca: string; marcaCustom: string;
  modelo: string; ano: string;
  tamanho: string; tamanhoCustom: string;
  material: string;
  grupo: string; grupoCustom: string;
  rodas: string;
  brakeType: string; wheelDiameter: string; suspensionType: string;
  groupsetTier: string; drivetrainSpeeds: string;
  acceptsTrade: boolean; negotiable: boolean;
  acceptsCall: boolean; contactEmail: string;
  numeroSerie: string;
  condicao: string;
  preco: string; cidade: string; estado: string;
  whatsapp: string;
  cpf: string;
  ownershipDeclared: boolean;
  termsAccepted: boolean;
};
type FieldKey = keyof FormFields;

const EMPTY: FormFields = {
  grupoCategoria: "bikes", subcategoria: "",
  titulo: "", descricao: "",
  marca: "", marcaCustom: "",
  modelo: "", ano: "",
  tamanho: "", tamanhoCustom: "",
  material: "",
  grupo: "", grupoCustom: "",
  rodas: "",
  brakeType: "", wheelDiameter: "", suspensionType: "",
  groupsetTier: "", drivetrainSpeeds: "",
  acceptsTrade: false, negotiable: false,
  acceptsCall: false, contactEmail: "",
  numeroSerie: "",
  condicao: "",
  preco: "", cidade: "", estado: "",
  whatsapp: "",
  cpf: "",
  ownershipDeclared: false,
  termsAccepted: false,
};

const labelCls = "block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wide";

function inputCls(e?: string) {
  return `w-full bg-white border text-[#0F172A] text-base sm:text-sm rounded-lg px-3 h-11 focus:outline-none placeholder:text-slate-400 transition-colors ${
    e ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#F97316]"
  }`;
}
function selectCls(e?: string) {
  return `w-full bg-white border text-[#0F172A] text-base sm:text-sm rounded-lg px-3 h-11 focus:outline-none transition-colors ${
    e ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#F97316]"
  }`;
}
function textareaCls(e?: string) {
  return `w-full bg-white border text-[#0F172A] text-base sm:text-sm rounded-lg px-3 py-3 min-h-[100px] resize-y focus:outline-none placeholder:text-slate-400 transition-colors ${
    e ? "border-red-400 focus:border-red-500" : "border-slate-200 focus:border-[#F97316]"
  }`;
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
    <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
      </svg>
      {msg}
    </p>
  );
}

function Field({ label, error, children, id }: { label: string; error?: string; children: React.ReactNode; id?: string }) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      {children}
      <FieldError msg={error} />
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-base font-black text-[#0F172A] border-b border-slate-200 pb-3 mb-5">
      {children}
    </h2>
  );
}

const planBg: Record<PlanSlug, string> = {
  free: "border-slate-300",
  featured: "border-[#F97316]",
  store: "border-amber-500",
};

const planCta: Record<PlanSlug, string> = {
  free: "Gratuito",
  featured: "Destaque — R$ 29,90",
  store: "Loja — R$ 99,90/mês",
};

export default function AnunciarPage() {
  const [submitted, setSubmitted] = useState(false);
  const [sellerPublicId, setSellerPublicId] = useState<string | null>(null);
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanSlug>("free");
  const [fields, setFields] = useState<FormFields>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [photos, setPhotos] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<{ min: number; max: number; count: number } | null>(null);
  const [serialStatus, setSerialStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [serialConflictId, setSerialConflictId] = useState<string | undefined>();

  const titleAutoRef = useRef(false);

  const fetchPriceRange = useCallback(async (subcategoria: string, condicao: string, marca: string) => {
    if (!subcategoria || !condicao) { setPriceRange(null); return; }
    try {
      const params = new URLSearchParams({ subcategoria, condicao });
      if (marca && marca !== "outra") params.set("marca", marca);
      const res  = await fetch(`/api/preco-mercado?${params}`);
      const data = await res.json() as { range: { min: number; max: number; count: number } | null };
      setPriceRange(data.range);
    } catch { setPriceRange(null); }
  }, []);

  useEffect(() => {
    const marca = fields.marca === "outra" ? fields.marcaCustom : fields.marca;
    if (marca && fields.modelo && fields.ano) {
      const auto = `${marca} ${fields.modelo} ${fields.ano}`.trim();
      if (!fields.titulo || titleAutoRef.current) {
        setFields((f) => ({ ...f, titulo: auto }));
        titleAutoRef.current = true;
      }
    }
  }, [fields.marca, fields.marcaCustom, fields.modelo, fields.ano]);

  useEffect(() => {
    const marca = fields.marca === "outra" ? "" : fields.marca;
    fetchPriceRange(fields.subcategoria, fields.condicao, marca);
  }, [fields.subcategoria, fields.condicao, fields.marca, fetchPriceRange]);

  async function checkSerialDuplicate(value: string) {
    if (value.length < 3) return;
    setSerialStatus("checking");
    try {
      const res = await fetch(`/api/serial/check?q=${encodeURIComponent(value)}`);
      const data = await res.json() as { available: boolean; listingId?: string };
      setSerialStatus(data.available ? "available" : "taken");
      setSerialConflictId(data.listingId);
    } catch {
      setSerialStatus("idle");
    }
  }

  const parsed = formSchema.safeParse(fields);
  const ferr = parsed.success ? {} : parsed.error.flatten().fieldErrors;

  function err(k: FieldKey): string | undefined {
    if (!touched[k] && !submitAttempted) return undefined;
    return (ferr as Record<string, string[] | undefined>)[k]?.[0];
  }

  function onChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFields((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "grupoCategoria") next.subcategoria = "";
      return next;
    });
  }
  function onBlur(e: FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  }
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitAttempted(true);
    setServerError(null);
    if (!parsed.success) return;
    if (photos.length === 0) return;
    startTransition(async () => {
      const [foto1 = "", foto2 = "", foto3 = ""] = photos;
      const resolvedFields = {
        ...fields,
        marca: fields.marca === "outra" ? fields.marcaCustom.trim() : fields.marca,
        tamanho: fields.tamanho === "outro" ? fields.tamanhoCustom.trim() : fields.tamanho,
        grupo: fields.grupo === "outro" ? fields.grupoCustom.trim() : fields.grupo,
        contactEmail: fields.contactEmail.trim() || undefined,
      };
      const result = await submitListing({ ...resolvedFields, plano: selectedPlan, foto1, foto2, foto3, cfTurnstileToken: turnstileToken ?? undefined });
      if (result.ok) {
        setSubmitted(true);
        setSellerPublicId(result.sellerPublicId ?? null);
      } else {
        setServerError(result.error);
      }
    });
  }

  const selectedGroup = categoryGroups[0];
  const turnstileRequired = !!TURNSTILE_SITE_KEY;
  const isInvalid = !parsed.success || photos.length === 0 || serialStatus === "taken" || serialStatus === "checking" || (turnstileRequired && !turnstileToken);

  const INSURANCE_URL = process.env.NEXT_PUBLIC_INSURANCE_PARTNER_URL ?? "";

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10 sm:py-14 flex flex-col items-center text-center gap-6">
        {/* Confirmação */}
        <div className="w-16 h-16 rounded-full bg-emerald-50 border-2 border-emerald-500 flex items-center justify-center">
          <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black mb-2 text-[#0F172A]">Anúncio criado!</h1>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Publicado com o plano{" "}
            <span className="text-[#0F172A] font-semibold">{planCta[selectedPlan]}</span>
            . Compradores entrarão em contato pelo WhatsApp.
          </p>
        </div>

        {/* CTAs principais */}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs">
          <Link
            href="/anuncios"
            className="flex-1 text-center bg-[#F97316] text-white font-bold text-sm h-11 flex items-center justify-center rounded-xl hover:bg-[#EA6C04] transition-colors"
          >
            Ver anúncios
          </Link>
          <button
            onClick={() => { setSubmitted(false); setFields(EMPTY); setTouched({}); setSubmitAttempted(false); setPhotos([]); setShowEmailInput(false); setSellerPublicId(null); }}
            className="flex-1 border border-slate-200 text-[#0F172A] text-sm font-semibold h-11 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Criar outro
          </button>
        </div>
        {sellerPublicId && (
          <Link
            href={`/vendedor/${sellerPublicId}`}
            className="text-xs text-slate-500 hover:text-[#1E3A5F] underline transition-colors"
          >
            Ver seu perfil público de vendedor →
          </Link>
        )}

        {/* Blocos contextuais pós-publicação */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
          {/* Lojas próximas */}
          <Link
            href={`/lojas?estado=${fields.estado}`}
            className="flex flex-col gap-2 p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 text-left transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Sua bike precisa de revisão?</p>
              <p className="text-xs text-slate-500 mt-0.5">Ver oficinas e bike fitters parceiros na sua cidade →</p>
            </div>
          </Link>

          {/* Seguro */}
          <div className="flex flex-col gap-2 p-4 rounded-xl border border-slate-200 bg-white text-left">
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A]">Proteja sua próxima bike</p>
              {INSURANCE_URL ? (
                <a href={INSURANCE_URL} target="_blank" rel="noopener noreferrer sponsored" className="text-xs text-[#F97316] font-semibold hover:underline mt-0.5 block">
                  Cotar seguro para bike →
                </a>
              ) : (
                <p className="text-xs text-slate-400 mt-0.5">Seguros para bike em breve no PedalMarket.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black mb-1 text-[#0F172A]">Publicar anúncio</h1>
        <p className="text-slate-500 text-sm">
          Preencha os dados da bike para atrair compradores.
        </p>
      </div>

      {submitAttempted && isInvalid && (
        <div className="mb-6 flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
          <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          Corrija os campos destacados antes de publicar.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
        {/* Categoria */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <SectionTitle>Categoria</SectionTitle>
          <Field label="Tipo de bike" error={err("subcategoria")}>
            <select
              name="subcategoria"
              value={fields.subcategoria}
              onChange={onChange}
              onBlur={onBlur}
              className={selectCls(err("subcategoria"))}
            >
              <option value="">Selecione a categoria</option>
              {selectedGroup.subcategories.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
        </section>

        {/* Sobre o item */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <SectionTitle>Sobre o item</SectionTitle>
          <div className="flex flex-col gap-4">
            <Field label="Título do anúncio" error={err("titulo")} id="field-titulo">
              <input
                type="text"
                id="field-titulo"
                name="titulo"
                value={fields.titulo}
                onChange={(e) => { titleAutoRef.current = false; onChange(e); }}
                onBlur={onBlur}
                className={inputCls(err("titulo"))}
                placeholder="Ex: Trek Émonda SL 6 Disc 2022"
                autoComplete="off"
              />
            </Field>

            <Field label="Descrição" error={err("descricao")}>
              <textarea
                name="descricao"
                value={fields.descricao}
                onChange={onChange}
                onBlur={onBlur}
                className={textareaCls(err("descricao"))}
                placeholder="Descreva o estado do item, histórico de uso, acessórios incluídos..."
              />
            </Field>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Marca — picklist */}
              <div className="flex flex-col gap-2">
                <Field label="Marca" error={err("marca")}>
                  <select
                    name="marca"
                    value={fields.marca}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={selectCls(err("marca"))}
                  >
                    <option value="">Selecione a marca</option>
                    {BIKE_BRANDS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                    <option value="outra">Outra marca</option>
                  </select>
                </Field>
                {fields.marca === "outra" && (
                  <input
                    type="text"
                    name="marcaCustom"
                    value={fields.marcaCustom}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={inputCls(err("marcaCustom"))}
                    placeholder="Nome da marca"
                    autoComplete="off"
                    autoFocus
                  />
                )}
                {err("marcaCustom") && <FieldError msg={err("marcaCustom")} />}
              </div>

              <Field label="Modelo" error={err("modelo")}>
                <input
                  type="text"
                  name="modelo"
                  value={fields.modelo}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={inputCls(err("modelo"))}
                  placeholder="Ex: Émonda SL 6 Disc"
                  autoComplete="off"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Ano — select */}
              <Field label="Ano" error={err("ano")}>
                <select
                  name="ano"
                  value={fields.ano}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={selectCls(err("ano"))}
                >
                  <option value="">Selecione o ano</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </Field>

              <Field label="Condição" error={err("condicao")}>
                <select
                  name="condicao"
                  value={fields.condicao}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={selectCls(err("condicao"))}
                >
                  <option value="">Selecione</option>
                  <option value="novo">Novo</option>
                  <option value="usado_excelente">Ótimo</option>
                  <option value="usado_bom">Bom</option>
                  <option value="usado_regular">Regular</option>
                </select>
              </Field>
            </div>

            {/* Bike fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tamanho — picklist */}
              <div className="flex flex-col gap-2">
                <Field label="Tamanho do quadro" error={err("tamanho")}>
                  <select
                    name="tamanho"
                    value={fields.tamanho}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={selectCls(err("tamanho"))}
                  >
                    <option value="">Selecione o tamanho</option>
                    <optgroup label="Alfa (road, MTB, gravel)">
                      {["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Numérico cm (road/gravel)">
                      {["44","46","47","48","49","50","51","52","53","54","55","56","57","58","60","62"].map((s) => (
                        <option key={s} value={s}>{s} cm</option>
                      ))}
                    </optgroup>
                    <optgroup label='Numérico " (MTB legacy)'>
                      {['13"','15"','17"','19"','21"'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </optgroup>
                    <option value="outro">Outro tamanho</option>
                  </select>
                </Field>
                {fields.tamanho === "outro" && (
                  <input
                    type="text"
                    name="tamanhoCustom"
                    value={fields.tamanhoCustom}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={inputCls(err("tamanhoCustom"))}
                    placeholder="Ex: 56.5, 580mm..."
                    autoComplete="off"
                    autoFocus
                  />
                )}
                {err("tamanhoCustom") && <FieldError msg={err("tamanhoCustom")} />}
              </div>

              <Field label="Material do quadro" error={err("material")}>
                <select
                  name="material"
                  value={fields.material}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={selectCls(err("material"))}
                >
                  <option value="">Selecione</option>
                  <option value="carbono">Carbono</option>
                  <option value="aluminio">Alumínio</option>
                  <option value="aco">Aço</option>
                  <option value="titanio">Titânio</option>
                  <option value="outro">Outro</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Grupo/Câmbio — grouped picklist */}
              <div className="flex flex-col gap-2">
                <Field label="Grupo / Câmbio" error={err("grupo")}>
                  <select
                    name="grupo"
                    value={fields.grupo}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={selectCls(err("grupo"))}
                  >
                    <option value="">Selecione o grupo</option>
                    {GROUPSET_GROUPS.map((g) => (
                      <optgroup key={g.brand} label={g.brand}>
                        {g.options.map((o) => (
                          <option key={o} value={o}>{o}</option>
                        ))}
                      </optgroup>
                    ))}
                    <option value="outro">Outro grupo</option>
                  </select>
                </Field>
                {fields.grupo === "outro" && (
                  <input
                    type="text"
                    name="grupoCustom"
                    value={fields.grupoCustom}
                    onChange={onChange}
                    onBlur={onBlur}
                    className={inputCls(err("grupoCustom"))}
                    placeholder="Ex: Rotor Aldhu, e*thirteen..."
                    autoComplete="off"
                    autoFocus
                  />
                )}
                {err("grupoCustom") && <FieldError msg={err("grupoCustom")} />}
              </div>

              <Field label="Rodas / Wheelset" error={err("rodas")}>
                <input
                  type="text"
                  name="rodas"
                  value={fields.rodas}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={inputCls(err("rodas"))}
                  placeholder="Ex: Mavic Ksyrium, Bontrager Paradigm..."
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Tipo de freio" error={err("brakeType")}>
                <select name="brakeType" value={fields.brakeType} onChange={onChange} onBlur={onBlur} className={selectCls(err("brakeType"))}>
                  <option value="">Selecione</option>
                  <option value="disco_hidraulico">Disco hidráulico</option>
                  <option value="disco_mecanico">Disco mecânico</option>
                  <option value="rim_brake">Rim brake (pista/aero)</option>
                  <option value="outro">Outro</option>
                </select>
              </Field>
              <Field label="Aro / Diâmetro" error={err("wheelDiameter")}>
                <select name="wheelDiameter" value={fields.wheelDiameter} onChange={onChange} onBlur={onBlur} className={selectCls(err("wheelDiameter"))}>
                  <option value="">Selecione</option>
                  <option value="700c">700c (Estrada/Gravel)</option>
                  <option value="650b">650b (Gravel plus)</option>
                  <option value="29">29&quot; (MTB)</option>
                  <option value="27_5">27.5&quot; (MTB)</option>
                  <option value="26">26&quot; (MTB legacy)</option>
                  <option value="20">20&quot; (BMX/Infantil)</option>
                  <option value="outro">Outro</option>
                </select>
              </Field>
              <Field label="Suspensão" error={err("suspensionType")}>
                <select name="suspensionType" value={fields.suspensionType} onChange={onChange} onBlur={onBlur} className={selectCls(err("suspensionType"))}>
                  <option value="">Selecione</option>
                  <option value="rigida">Rígida</option>
                  <option value="hardtail">Hardtail</option>
                  <option value="dianteira_only">Só dianteira</option>
                  <option value="full_suspension">Full suspension</option>
                </select>
              </Field>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nível do grupo" error={err("groupsetTier")}>
                <select name="groupsetTier" value={fields.groupsetTier} onChange={onChange} onBlur={onBlur} className={selectCls(err("groupsetTier"))}>
                  <option value="">Selecione (opcional)</option>
                  <option value="entry">Entrada (Tourney, Claris, Sora)</option>
                  <option value="mid">Médio (Tiagra, 105, GRX 400)</option>
                  <option value="high">Alto desempenho (Ultegra, GRX 810)</option>
                  <option value="top">Topo de linha (Dura-Ace, SRAM Red)</option>
                </select>
              </Field>
              <Field label="Velocidades" error={err("drivetrainSpeeds")}>
                <select name="drivetrainSpeeds" value={fields.drivetrainSpeeds} onChange={onChange} onBlur={onBlur} className={selectCls(err("drivetrainSpeeds"))}>
                  <option value="">Selecione (opcional)</option>
                  {["13","12","11","10","9","8","7","1"].map((v) => (
                    <option key={v} value={v}>{v} velocidades</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="flex flex-col gap-1 pt-1">
              <label className="flex items-center gap-3 cursor-pointer min-h-[44px] py-1">
                <input
                  type="checkbox"
                  checked={fields.acceptsTrade}
                  onChange={(e) => setFields((f) => ({ ...f, acceptsTrade: e.target.checked }))}
                  className="h-5 w-5 rounded border-slate-300 accent-[#F97316] flex-shrink-0"
                />
                <span className="text-sm text-slate-700">Aceito troca (pode propor troca ao entrar em contato)</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer min-h-[44px] py-1">
                <input
                  type="checkbox"
                  checked={fields.negotiable}
                  onChange={(e) => setFields((f) => ({ ...f, negotiable: e.target.checked }))}
                  className="h-5 w-5 rounded border-slate-300 accent-[#F97316] flex-shrink-0"
                />
                <span className="text-sm text-slate-700">Valor negociável</span>
              </label>
            </div>

            <Field
              label="Número de série"
              error={serialStatus === "taken" ? "Este serial já está em um anúncio ativo" : err("numeroSerie")}
              id="field-numeroSerie"
            >
              <div className="relative">
                <input
                  type="text"
                  id="field-numeroSerie"
                  name="numeroSerie"
                  value={fields.numeroSerie}
                  onChange={(e) => {
                    onChange(e);
                    setSerialStatus("idle");
                    setSerialConflictId(undefined);
                  }}
                  onBlur={(e) => {
                    onBlur(e);
                    checkSerialDuplicate(e.target.value.trim());
                  }}
                  className={inputCls(serialStatus === "taken" ? "taken" : err("numeroSerie"))}
                  placeholder="Ex: WTU123456789 (encontrado no quadro ou nota fiscal)"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                />
                {serialStatus === "checking" && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    <svg className="w-4 h-4 text-slate-400 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                  </span>
                )}
                {serialStatus === "available" && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}
                {serialStatus === "taken" && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2">
                    <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </span>
                )}
              </div>
              {serialStatus === "taken" && serialConflictId && (
                <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  Este serial já está registrado em{" "}
                  <a href={`/anuncios/${serialConflictId}`} target="_blank" className="underline font-semibold">
                    um anúncio ativo
                  </a>
                  . Se você é o proprietário legítimo, utilize{" "}
                  <a href="/verificar" target="_blank" className="underline font-semibold">
                    /verificar
                  </a>{" "}
                  para reportar.
                </p>
              )}
              {serialStatus === "available" && (
                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                  Serial verificado — não há outros anúncios ativos com este número
                </p>
              )}
              {serialStatus === "idle" && (
                <p className="text-xs text-slate-400 mt-1">Exibido publicamente. Ajuda compradores a verificar a procedência da bike.</p>
              )}
            </Field>
          </div>
        </section>

        {/* Valor e localização */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <SectionTitle>Valor e localização</SectionTitle>
          <div className="flex flex-col gap-4">
            <Field label="Preço (R$)" error={err("preco")}>
              <input
                type="number"
                name="preco"
                value={fields.preco}
                onChange={onChange}
                onBlur={onBlur}
                className={inputCls(err("preco"))}
                placeholder="Ex: 3500"
                min={0}
                step={1}
                inputMode="decimal"
              />
              {priceRange && (
                <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-[#F97316] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  Mercado:{" "}
                  <span className="font-semibold text-[#0F172A]">
                    {(priceRange.min / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    {" – "}
                    {(priceRange.max / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </span>
                  <span className="text-slate-400">({priceRange.count} anúncios similares)</span>
                </p>
              )}
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Cidade" error={err("cidade")}>
                <input
                  type="text"
                  name="cidade"
                  value={fields.cidade}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={inputCls(err("cidade"))}
                  placeholder="Ex: São Paulo"
                />
              </Field>
              <Field label="Estado" error={err("estado")}>
                <select
                  name="estado"
                  value={fields.estado}
                  onChange={onChange}
                  onBlur={onBlur}
                  className={selectCls(err("estado"))}
                >
                  <option value="">Selecione o estado</option>
                  {BR_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        </section>

        {/* Fotos */}
        <section className="bg-[#0f172a] rounded-2xl border border-white/10 p-5 sm:p-6">
          <h2 className="text-base font-black text-white border-b border-white/10 pb-3 mb-5">
            Fotos
          </h2>
          <PhotoUploader
            onChange={setPhotos}
            error={
              submitAttempted && photos.length === 0
                ? "Pelo menos uma foto é obrigatória"
                : undefined
            }
          />
        </section>

        {/* Contato */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <SectionTitle>Contato</SectionTitle>
          <Field label="WhatsApp (somente números)" error={err("whatsapp")} id="field-whatsapp">
            <input
              type="tel"
              id="field-whatsapp"
              name="whatsapp"
              value={fields.whatsapp}
              onChange={onChange}
              onBlur={onBlur}
              className={inputCls(err("whatsapp"))}
              placeholder="Ex: 11999990001"
              inputMode="tel"
              autoComplete="tel"
            />
          </Field>
          <p className="text-xs text-slate-500 mt-2">
            O comprador entrará em contato diretamente por esse número. Inclua DDD.
          </p>

          <div className="flex flex-col gap-1 pt-2">
            <label className="flex items-center gap-3 cursor-pointer min-h-[44px] py-1">
              <input
                type="checkbox"
                checked={fields.acceptsCall}
                onChange={(e) => setFields((f) => ({ ...f, acceptsCall: e.target.checked }))}
                className="h-5 w-5 rounded border-slate-300 accent-[#F97316] flex-shrink-0"
              />
              <span className="text-sm text-slate-700">Aceito ligação pelo mesmo número</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer min-h-[44px] py-1">
              <input
                type="checkbox"
                checked={showEmailInput}
                onChange={(e) => {
                  setShowEmailInput(e.target.checked);
                  if (!e.target.checked) setFields((f) => ({ ...f, contactEmail: "" }));
                }}
                className="h-5 w-5 rounded border-slate-300 accent-[#F97316] flex-shrink-0"
              />
              <span className="text-sm text-slate-700">Aceito contato por e-mail</span>
            </label>

            {showEmailInput && (
              <input
                type="email"
                name="contactEmail"
                value={fields.contactEmail.trim()}
                onChange={(e) => setFields((f) => ({ ...f, contactEmail: e.target.value }))}
                onBlur={onBlur}
                className={inputCls(err("contactEmail"))}
                placeholder="seu@email.com (nunca exibido publicamente)"
                autoComplete="email"
              />
            )}
            {err("contactEmail") && <FieldError msg={err("contactEmail")} />}
          </div>
        </section>

        {/* Plano */}
        <section>
          <h2 className="text-base font-black mb-1 text-[#0F172A]">Escolha seu plano</h2>
          <p className="text-sm text-slate-500 mb-5">
            Você pode começar gratuitamente e fazer upgrade depois.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan) => {
              const isFree = plan.priceCents === 0;
              const isSelected = selectedPlan === plan.slug;
              const isStore = plan.slug === "store";
              const price = isFree
                ? "Grátis"
                : (plan.priceCents / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  });

              if (!isFree) {
                return (
                  <div
                    key={plan.slug}
                    className="relative text-left rounded-2xl p-5 border-2 border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed"
                  >
                    <span className="absolute top-3 right-3 inline-block bg-slate-200 text-slate-500 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">
                      Em breve
                    </span>
                    <p className="font-black text-base mb-0.5 text-slate-400">{plan.name}</p>
                    <p className="text-xl font-black text-slate-400">
                      {price}
                      <span className="text-xs font-normal text-slate-400 ml-1">
                        {isStore ? "/mês" : "/anúncio"}
                      </span>
                    </p>
                    <ul className="mt-3 flex flex-col gap-1.5">
                      {plan.perks.slice(0, 3).map((p) => (
                        <li key={p} className="text-xs text-slate-400 flex gap-1.5 items-start">
                          <span className="mt-0.5">✓</span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              }

              return (
                <button
                  key={plan.slug}
                  type="button"
                  onClick={() => setSelectedPlan(plan.slug)}
                  className={`relative text-left rounded-2xl p-5 border-2 transition-all bg-white ${
                    isSelected ? planBg[plan.slug] : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {isSelected && (
                    <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#F97316] flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  )}
                  <p className="font-black text-base mb-0.5 text-[#0F172A]">{plan.name}</p>
                  <p className="text-xl font-black text-[#1E3A5F]">{price}</p>
                  <ul className="mt-3 flex flex-col gap-1.5">
                    {plan.perks.slice(0, 3).map((p) => (
                      <li key={p} className="text-xs text-slate-500 flex gap-1.5 items-start">
                        <span className="text-[#C2600A] mt-0.5">✓</span>
                        {p}
                      </li>
                    ))}
                    {plan.perks.length > 3 && (
                      <li className="text-xs text-slate-500">+ {plan.perks.length - 3} mais benefícios</li>
                    )}
                  </ul>
                </button>
              );
            })}
          </div>
        </section>

        {/* Dados legais */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
          <SectionTitle>Identificação e declarações legais</SectionTitle>
          <div className="flex flex-col gap-4">
            <Field label="CPF do anunciante (somente números)" error={err("cpf")} id="field-cpf">
              <input
                type="text"
                id="field-cpf"
                name="cpf"
                value={fields.cpf}
                inputMode="numeric"
                maxLength={11}
                onChange={(e) => setFields((f) => ({ ...f, cpf: e.target.value.replace(/\D/g, "") }))}
                onBlur={onBlur}
                className={inputCls(err("cpf"))}
                placeholder="Apenas os 11 dígitos, sem pontos ou traços"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
              />
              <p className="text-xs text-slate-400 mt-1">Nunca exibido publicamente. Exigido por lei para prevenir receptação (Art. 180 CP).</p>
            </Field>

            <div className="flex items-start gap-3 pt-1 min-h-[44px]">
              <input
                type="checkbox"
                id="ownershipDeclared"
                checked={fields.ownershipDeclared}
                onChange={(e) => setFields((f) => ({ ...f, ownershipDeclared: e.target.checked }))}
                className="mt-0.5 h-5 w-5 rounded border-slate-300 accent-[#F97316] flex-shrink-0"
              />
              <label htmlFor="ownershipDeclared" className="text-sm text-slate-600 leading-relaxed cursor-pointer">
                Declaro, sob as penas da lei (Art. 180 do Código Penal — Receptação), que sou o <strong>legítimo proprietário</strong> deste bem, que ele não é produto de roubo, furto ou qualquer ilícito penal, e que as informações prestadas, incluindo o número de série, são verdadeiras.
              </label>
            </div>
            {submitAttempted && !fields.ownershipDeclared && (
              <p className="text-xs text-red-500 -mt-2">Declaração obrigatória</p>
            )}

            <p className="text-xs text-slate-500 mt-1">
              Em caso de ordem judicial, CPF e dados de conexão (IP) poderão ser compartilhados com autoridades policiais conforme LGPD art. 7º, VI e Marco Civil art. 15.
            </p>

            <div className="flex items-start gap-3 min-h-[44px]">
              <input
                type="checkbox"
                id="termsAccepted"
                checked={fields.termsAccepted}
                onChange={(e) => setFields((f) => ({ ...f, termsAccepted: e.target.checked }))}
                className="mt-0.5 h-5 w-5 rounded border-slate-300 accent-[#F97316] flex-shrink-0"
              />
              <label htmlFor="termsAccepted" className="text-sm text-slate-600 leading-relaxed cursor-pointer">
                Li e aceito os{" "}
                <a href="/termos-de-uso" target="_blank" className="text-[#1E3A5F] underline hover:text-[#C2600A]">
                  Termos de Uso
                </a>{" "}
                e a{" "}
                <a href="/politica-de-privacidade" target="_blank" className="text-[#1E3A5F] underline hover:text-[#C2600A]">
                  Política de Privacidade
                </a>
                .
              </label>
            </div>
            {submitAttempted && !fields.termsAccepted && (
              <p className="text-xs text-red-500 -mt-2">Aceite dos termos é obrigatório</p>
            )}
          </div>
        </section>

        {/* CAPTCHA */}
        {TURNSTILE_SITE_KEY && (
          <div className="flex justify-center">
            <Turnstile
              siteKey={TURNSTILE_SITE_KEY}
              onSuccess={(token) => setTurnstileToken(token)}
              onExpire={() => setTurnstileToken(null)}
              onError={() => setTurnstileToken(null)}
            />
          </div>
        )}

        {/* Server error */}
        {serverError && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            {serverError}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending || (submitAttempted && isInvalid) || !fields.termsAccepted || !fields.ownershipDeclared}
          className={`w-full h-12 font-black text-base rounded-xl transition-colors ${
            isPending
              ? "bg-[#F97316]/60 text-white cursor-wait"
              : (submitAttempted && isInvalid) || !fields.termsAccepted || !fields.ownershipDeclared
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-[#F97316] text-white hover:bg-[#EA6C04]"
          }`}
        >
          {isPending
            ? "Publicando..."
            : `Publicar anúncio — ${
                selectedPlan === "free"
                  ? "Grátis"
                  : selectedPlan === "featured"
                  ? "Plano Destaque"
                  : "Plano Loja"
              }`}
        </button>
      </form>
    </div>
  );
}
