import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPartner } from "@/lib/partners-store";
import { cadastroLimit, checkLimit } from "@/lib/rate-limit";

const schema = z.object({
  name:        z.string().min(2).max(100),
  type:        z.enum(["bike_shop", "oficina", "bike_fitter"]),
  city:        z.string().min(2).max(100),
  state:       z.string().length(2),
  whatsapp:    z.string().regex(/^\d{10,11}$/),
  website:     z.string().url().max(200).optional().or(z.literal("")),
  description: z.string().max(500).optional(),
  services:    z.array(z.string().max(60)).min(1).max(10),
  email:       z.string().email().max(254),
});

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")?.trim()
    ?? "unknown";
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip = getIp(req);

  if (!(await checkLimit(cadastroLimit, `cadastro:${ip}`))) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde 1 hora." }, { status: 429 });
  }

  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Dados inválidos";
    return NextResponse.json({ error: msg }, { status: 422 });
  }

  const d = parsed.data;
  try {
    await createPartner({
      type: d.type,
      name: d.name,
      city: d.city,
      state: d.state,
      whatsapp: d.whatsapp,
      website: d.website || undefined,
      description: d.description,
      services: d.services,
      ownerEmail: d.email,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[lojas/cadastro]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
