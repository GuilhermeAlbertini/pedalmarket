import { NextRequest, NextResponse } from "next/server";
import { lookupSerial } from "@/lib/search-alerts";

// Rate limit: 20 queries per IP per minute
const rateMap = new Map<string, { count: number; firstAt: number }>();

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")?.trim()
    ?? "unknown";
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const ip  = getIp(req);
  const now = Date.now();
  const rec = rateMap.get(ip);

  if (rec && now - rec.firstAt < 60_000 && rec.count >= 20) {
    return NextResponse.json({ error: "Muitas consultas. Aguarde 1 minuto." }, { status: 429 });
  }
  rateMap.set(ip, {
    count:   (rec && now - rec.firstAt < 60_000 ? rec.count : 0) + 1,
    firstAt: rec && now - rec.firstAt < 60_000 ? rec.firstAt : now,
  });

  const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (q.length < 3) {
    return NextResponse.json({ error: "Número de série muito curto (mínimo 3 caracteres)." }, { status: 422 });
  }

  const results = await lookupSerial(q);
  return NextResponse.json({ results });
}
