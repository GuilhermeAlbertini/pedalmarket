import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { appendPrivacyRequest } from "@/lib/privacy-requests-store";
import type { PrivacyRequestType } from "@/types";

const REQ_MAX = 3;
const REQ_WINDOW_MS = 60 * 60 * 1000;
const reqAttempts = new Map<string, { count: number; firstAt: number }>();

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

const privacyRequestSchema = z.object({
  type: z.enum(["access", "deletion", "correction", "portability", "revoke"]),
  email: z.string().email("E-mail inválido"),
  detail: z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const now = Date.now();

  const rec = reqAttempts.get(ip);
  if (rec) {
    if (now - rec.firstAt < REQ_WINDOW_MS && rec.count >= REQ_MAX) {
      return NextResponse.json(
        { error: "Limite atingido. Tente em 1 hora." },
        { status: 429 }
      );
    }
    if (now - rec.firstAt >= REQ_WINDOW_MS) reqAttempts.delete(ip);
  }
  reqAttempts.set(ip, {
    count: (reqAttempts.get(ip)?.count ?? 0) + 1,
    firstAt: reqAttempts.get(ip)?.firstAt ?? now,
  });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const parsed = privacyRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  const requestId = crypto.randomUUID();
  try {
    await appendPrivacyRequest({
      id: requestId,
      type: parsed.data.type as PrivacyRequestType,
      email: parsed.data.email,
      ...(parsed.data.detail ? { detail: parsed.data.detail } : {}),
      requestedAt: new Date().toISOString(),
      requesterIp: ip,
      status: "pending",
    });
  } catch (err) {
    console.error("[privacy-request] appendPrivacyRequest error:", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }

  return NextResponse.json(
    { requestId, deadline: "15 dias úteis" },
    { headers: { "Cache-Control": "no-store" } }
  );
}
