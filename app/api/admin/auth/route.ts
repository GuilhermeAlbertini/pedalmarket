import { NextRequest, NextResponse } from "next/server";
import { computeAdminToken } from "@/lib/admin-auth";

const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

const attempts = new Map<string, { count: number; firstAt: number }>();

function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const now = Date.now();

  const rec = attempts.get(ip);
  if (rec) {
    if (now - rec.firstAt < WINDOW_MS && rec.count >= MAX_ATTEMPTS) {
      return NextResponse.json(
        { ok: false, error: "Muitas tentativas. Tente em 15 minutos." },
        { status: 429 }
      );
    }
    if (now - rec.firstAt >= WINDOW_MS) attempts.delete(ip);
  }

  let pin = "";
  try {
    const body = await req.json();
    pin = typeof body.pin === "string" ? body.pin : "";
  } catch {
    return NextResponse.json({ ok: false, error: "Requisição inválida" }, { status: 400 });
  }

  const expectedPin = process.env.ADMIN_PIN;
  if (!expectedPin) {
    console.error("ADMIN_PIN environment variable is not set");
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
  }

  // Timing-safe comparison
  let valid = pin.length === expectedPin.length;
  if (valid) {
    let diff = 0;
    for (let i = 0; i < pin.length; i++) {
      diff |= pin.charCodeAt(i) ^ expectedPin.charCodeAt(i);
    }
    valid = diff === 0;
  }

  if (!valid) {
    const existing = attempts.get(ip) ?? { count: 0, firstAt: now };
    attempts.set(ip, { count: existing.count + 1, firstAt: existing.firstAt });
    return NextResponse.json({ ok: false, error: "PIN incorreto" }, { status: 401 });
  }

  const token = await computeAdminToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set("pm_admin_token", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 8,
    path: "/admin",
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("pm_admin_token");
  return response;
}
