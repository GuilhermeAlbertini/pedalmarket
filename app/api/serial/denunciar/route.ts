import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSerialFlag } from "@/lib/serial-registry";

const schema = z.object({
  serial:      z.string().min(3, "Número de série muito curto"),
  bo_number:   z.string().optional(),
  notes:       z.string().max(1000).optional(),
  reported_by: z.string().email().optional(),
});

const rateMap = new Map<string, { count: number; firstAt: number }>();

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")?.trim()
    ?? "unknown";
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip = getIp(req);
  const now = Date.now();
  const rec = rateMap.get(ip);
  if (rec && now - rec.firstAt < 3_600_000 && rec.count >= 5) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde 1 hora." }, { status: 429 });
  }
  rateMap.set(ip, {
    count: (rec && now - rec.firstAt < 3_600_000 ? rec.count : 0) + 1,
    firstAt: rec && now - rec.firstAt < 3_600_000 ? rec.firstAt : now,
  });

  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos" }, { status: 422 });
  }

  try {
    await createSerialFlag({
      serial:       parsed.data.serial,
      bo_number:    parsed.data.bo_number,
      notes:        parsed.data.notes,
      reported_by:  parsed.data.reported_by,
      report_source: "user",
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[serial/denunciar]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
