"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { appendListing } from "@/lib/store";
import { checkSerialAvailable } from "@/lib/serial-registry";
import { createHash } from "crypto";
import { getOrCreateSellerProfile } from "@/lib/seller-store";
import type { PlanSlug } from "@/types";

const TERMS_VERSION = "2026-12";

const CURRENT_YEAR = new Date().getFullYear();

const BR_STATES = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG",
  "PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
] as const;

const ALLOWED_PHOTO_HOSTS = /\.(imgur\.com|googleusercontent\.com|unsplash\.com|supabase\.co)$|^placehold\.co$/;

function isAllowedImageUrl(val: string): boolean {
  try {
    const u = new URL(val);
    return u.protocol === "https:" && ALLOWED_PHOTO_HOSTS.test(u.hostname);
  } catch {
    return false;
  }
}

function sanitizeText(s: string): string {
  return s
    .replace(/[\r\n\x00-\x1f\x7f]/g, " ")
    .replace(/[<>"]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function validateCpf(cpf: string): boolean {
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(cpf[i]) * (10 - i);
  let r = (sum * 10) % 11;
  if (r === 10 || r === 11) r = 0;
  if (r !== parseInt(cpf[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(cpf[i]) * (11 - i);
  r = (sum * 10) % 11;
  if (r === 10 || r === 11) r = 0;
  return r === parseInt(cpf[10]);
}

// MCI art. 15 — CGNAT requires ip:port for unique user identification
async function getSubmitterIp(): Promise<{ ip: string; source: "x-real-ip" | "x-forwarded-for" | "unknown" }> {
  const h = await headers();

  // x-forwarded-for may carry "IP:port" from some proxies — capture port if present
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0].trim(); // first entry is the original client
    // If it already contains a port (e.g. "203.0.113.42:54321"), use it directly
    const hasPort = /:\d+$/.test(first) && !first.startsWith("["); // exclude bare IPv6
    if (hasPort) return { ip: first, source: "x-forwarded-for" };

    // Try to get port from a separate header
    const fwdPort = h.get("x-forwarded-port");
    if (fwdPort?.trim()) return { ip: `${first}:${fwdPort.trim()}`, source: "x-forwarded-for" };

    return { ip: first, source: "x-forwarded-for" };
  }

  const realIp = h.get("x-real-ip");
  if (realIp) {
    const ip = realIp.trim();
    const fwdPort = h.get("x-forwarded-port");
    if (fwdPort?.trim()) return { ip: `${ip}:${fwdPort.trim()}`, source: "x-real-ip" };
    return { ip, source: "x-real-ip" };
  }

  return { ip: "unknown", source: "unknown" };
}

const safeImageUrl = z
  .string()
  .refine(isAllowedImageUrl, "Apenas URLs https:// de hosts permitidos (Imgur, Google, Unsplash)");

const optionalSafeUrl = z.string().refine((val) => {
  if (val.trim() === "") return true;
  return isAllowedImageUrl(val);
}, "Apenas URLs https:// de hosts permitidos");

const submitSchema = z
  .object({
    grupoCategoria: z.string().min(1),
    subcategoria: z.string().min(1),
    titulo: z.string().min(5).max(120),
    descricao: z.string().min(20).max(2000),
    marca: z.string().min(1).max(60),
    modelo: z.string().min(1).max(60),
    ano: z.coerce.number().int().min(1980).max(CURRENT_YEAR),
    tamanho: z.string().optional(),
    material: z.enum(["carbono", "aluminio", "aco", "titanio", "outro"]).optional(),
    grupo: z.string().optional(),
    rodas: z.string().optional(),
    condicao: z.enum(["novo", "usado_excelente", "usado_bom", "usado_regular"]),
    preco: z.coerce.number().positive().max(200_000),
    cidade: z.string().min(1).max(60),
    estado: z.enum(BR_STATES),
    foto1: safeImageUrl,
    foto2: optionalSafeUrl,
    foto3: optionalSafeUrl,
    whatsapp: z
      .string()
      .regex(/^\d{10,11}$/, "10 ou 11 dígitos com DDD")
      .refine(
        (val) => {
          const ddd = parseInt(val.slice(0, 2), 10);
          return ddd >= 11 && ddd <= 99;
        },
        { message: "DDD inválido" }
      )
      .refine(
        (val) => !val.split("").every((c) => c === val[0]),
        { message: "Número de WhatsApp inválido" }
      ),
    plano: z.enum(["free", "featured", "store"]),
    numeroSerie: z.string().min(3, "Número de série deve ter pelo menos 3 caracteres"),
    cpf: z.string().regex(/^\d{11}$/, "CPF inválido").refine(validateCpf, "CPF inválido"),
    ownershipDeclared: z.literal(true, { error: "Declaração de propriedade obrigatória" }),
    termsAccepted: z.literal(true, { error: "Aceite dos termos é obrigatório" }),
    brakeType: z.enum(["disco_hidraulico", "disco_mecanico", "rim_brake", "outro"]).optional(),
    wheelDiameter: z.enum(["29", "27_5", "26", "700c", "650b", "20", "outro"]).optional(),
    suspensionType: z.enum(["rigida", "hardtail", "dianteira_only", "full_suspension"]).optional(),
    groupsetTier: z.enum(["entry", "mid", "high", "top"]).optional(),
    drivetrainSpeeds: z.enum(["1", "7", "8", "9", "10", "11", "12", "13"]).optional(),
    acceptsTrade: z.boolean().optional(),
    negotiable: z.boolean().optional(),
    acceptsCall: z.boolean().optional(),
    contactEmail: z.string().email().max(254).optional().or(z.literal("")),
    cfTurnstileToken: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const needsGroupset = !["urbana", "urbana-eletrica", "mtb-eletrica"].includes(data.subcategoria);
    if (!data.tamanho?.trim())
      ctx.addIssue({ code: "custom", path: ["tamanho"], message: "Obrigatório" });
    if (!data.material?.trim())
      ctx.addIssue({ code: "custom", path: ["material"], message: "Selecione o material" });
    if (needsGroupset && !data.grupo?.trim())
      ctx.addIssue({ code: "custom", path: ["grupo"], message: "Obrigatório" });
  });

export type SubmitResult =
  | { ok: true; id: string; sellerPublicId?: string }
  | { ok: false; error: string };

export async function submitListing(data: unknown): Promise<SubmitResult> {
  const parsed = submitSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: "Dados inválidos. Verifique os campos e tente novamente." };
  }

  const d = parsed.data;

  // Verificação Cloudflare Turnstile (apenas quando configurado em produção)
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret) {
    if (!d.cfTurnstileToken) {
      return { ok: false, error: "Verificação de segurança necessária. Recarregue a página." };
    }
    try {
      const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: turnstileSecret, response: d.cfTurnstileToken }),
      });
      const result = await verifyRes.json() as { success: boolean };
      if (!result.success) {
        return { ok: false, error: "Verificação de segurança falhou. Recarregue a página e tente novamente." };
      }
    } catch {
      return { ok: false, error: "Erro ao verificar CAPTCHA. Tente novamente." };
    }
  }

  // Block duplicate serial (defense in depth — client also checks via /api/serial/check)
  const { available, listingId } = await checkSerialAvailable(d.numeroSerie);
  if (!available) {
    return {
      ok: false,
      error: `Este número de série já está registrado em um anúncio ativo (ID: ${listingId}). Se você é o proprietário legítimo e este anúncio é fraudulento, utilize a página /verificar para reportar.`,
    };
  }

  const photos = [
    d.foto1,
    ...(d.foto2?.trim() ? [d.foto2] : []),
    ...(d.foto3?.trim() ? [d.foto3] : []),
  ];

  const id = `s-${Date.now()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
  const now = new Date().toISOString();
  const { ip: submitterIp, source: submitterIpSource } = await getSubmitterIp();

  await appendListing(
    {
      id,
      title: sanitizeText(d.titulo),
      description: sanitizeText(d.descricao),
      group: d.grupoCategoria,
      subcategory: d.subcategoria,
      brand: sanitizeText(d.marca),
      model: sanitizeText(d.modelo),
      year: d.ano,
      serialNumber: sanitizeText(d.numeroSerie),
      ...(d.tamanho?.trim() ? { frameSize: d.tamanho } : {}),
      ...(d.material ? { frameMaterial: d.material } : {}),
      ...(d.grupo?.trim() ? { groupset: sanitizeText(d.grupo) } : {}),
      ...(d.rodas?.trim() ? { wheelset: sanitizeText(d.rodas) } : {}),
      ...(d.brakeType ? { brakeType: d.brakeType } : {}),
      ...(d.wheelDiameter ? { wheelDiameter: d.wheelDiameter } : {}),
      ...(d.suspensionType ? { suspensionType: d.suspensionType } : {}),
      ...(d.groupsetTier ? { groupsetTier: d.groupsetTier } : {}),
      ...(d.drivetrainSpeeds ? { drivetrainSpeeds: d.drivetrainSpeeds } : {}),
      ...(d.acceptsTrade !== undefined ? { acceptsTrade: d.acceptsTrade } : {}),
      ...(d.negotiable !== undefined ? { negotiable: d.negotiable } : {}),
      acceptsCall: d.acceptsCall ?? false,
      ...(d.contactEmail?.trim() ? { contactEmail: d.contactEmail.trim() } : {}),
      priceCents: Math.round(d.preco * 100),
      condition: d.condicao,
      city: sanitizeText(d.cidade),
      state: d.estado,
      photos,
      whatsapp: d.whatsapp,
      createdAt: now,
      plan: d.plano as PlanSlug,
    },
    {
      timestamp: now,
      termsVersion: TERMS_VERSION,
      ip: submitterIp,
      ownerCpf: d.cpf,
      ownershipDeclaredAt: now,
      submitterIp,
      submitterIpSource,
    }
  );

  const cpfHash = createHash("sha256").update(d.cpf + (process.env.APP_CPF_SALT ?? "")).digest("hex");
  const sellerPublicId = await getOrCreateSellerProfile(cpfHash).catch(() => null);

  return { ok: true, id, sellerPublicId: sellerPublicId ?? undefined };
}
