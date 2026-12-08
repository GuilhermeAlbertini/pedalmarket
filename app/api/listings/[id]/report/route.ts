import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { LISTING_ID_REGEX } from "@/lib/store";
import { appendReport } from "@/lib/reports-store";
import type { ReportReason } from "@/types";

const REPORT_MAX = 5;
const REPORT_WINDOW_MS = 60 * 60 * 1000;
const reportAttempts = new Map<string, { count: number; firstAt: number }>();

function getClientIp(req: NextRequest): {
  ip: string;
  source: "x-real-ip" | "x-forwarded-for" | "unknown";
} {
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return { ip: realIp.trim(), source: "x-real-ip" };
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return { ip: forwarded.split(",")[0].trim(), source: "x-forwarded-for" };
  return { ip: "unknown", source: "unknown" };
}

const reportSchema = z.object({
  reason: z.enum([
    "produto_roubado_furtado",
    "anuncio_falso",
    "preco_abusivo",
    "conteudo_inadequado",
    "outro",
  ]),
  detail: z.string().max(500).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { ip, source } = getClientIp(req);
  const now = Date.now();

  const rec = reportAttempts.get(ip);
  if (rec) {
    if (now - rec.firstAt < REPORT_WINDOW_MS && rec.count >= REPORT_MAX) {
      return NextResponse.json(
        { error: "Limite de denúncias atingido. Tente em 1 hora." },
        { status: 429 }
      );
    }
    if (now - rec.firstAt >= REPORT_WINDOW_MS) reportAttempts.delete(ip);
  }
  reportAttempts.set(ip, {
    count: (reportAttempts.get(ip)?.count ?? 0) + 1,
    firstAt: reportAttempts.get(ip)?.firstAt ?? now,
  });

  const { id } = await params;
  if (!LISTING_ID_REGEX.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const reportId = crypto.randomUUID();
  try {
    await appendReport({
      id: reportId,
      listingId: id,
      reason: parsed.data.reason as ReportReason,
      ...(parsed.data.detail ? { detail: parsed.data.detail } : {}),
      reportedAt: new Date().toISOString(),
      reporterIp: ip,
      reporterIpSource: source,
      status: "open",
    });
  } catch (err) {
    console.error("[report] appendReport error:", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }

  return NextResponse.json(
    { reportId },
    { headers: { "Cache-Control": "no-store" } }
  );
}
