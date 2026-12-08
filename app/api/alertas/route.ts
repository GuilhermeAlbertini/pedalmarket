import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAlert } from "@/lib/search-alerts";
import { sendConfirmationEmail } from "@/lib/email";

const schema = z.object({
  email:        z.string().email("E-mail inválido").max(254),
  subcategoria: z.string().max(60).optional(),
  marca:        z.string().max(60).optional(),
  estado:       z.string().max(2).optional(),
  preco_max:    z.coerce.number().positive().max(500_000).optional(),
  tamanho:      z.string().max(20).optional(),
  condicao:     z.string().max(30).optional(),
});

// Simple in-memory rate limit: 5 subscriptions per IP per hour
const rateLimitMap = new Map<string, { count: number; firstAt: number }>();

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")?.trim()
    ?? "unknown";
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip  = getIp(req);
  const now = Date.now();
  const rec = rateLimitMap.get(ip);

  if (rec && now - rec.firstAt < 3_600_000 && rec.count >= 5) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde 1 hora." }, { status: 429 });
  }
  rateLimitMap.set(ip, {
    count:   (rec && now - rec.firstAt < 3_600_000 ? rec.count : 0) + 1,
    firstAt: rec && now - rec.firstAt < 3_600_000 ? rec.firstAt : now,
  });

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
    const { confirmation_token } = await createAlert({
      email:        d.email,
      subcategoria: d.subcategoria,
      marca:        d.marca,
      estado:       d.estado,
      preco_max:    d.preco_max ? Math.round(d.preco_max * 100) : undefined,
      tamanho:      d.tamanho,
      condicao:     d.condicao,
    });

    await sendConfirmationEmail(d.email, confirmation_token);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[alertas] create error:", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
