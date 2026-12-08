import { NextRequest, NextResponse } from "next/server";
import { getPriceRange } from "@/lib/search-alerts";

const rateMap = new Map<string, { count: number; firstAt: number }>();

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")?.trim()
    ?? "unknown";
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const ip = getIp(req);
  const now = Date.now();
  const rec = rateMap.get(ip);
  if (rec && now - rec.firstAt < 60_000 && rec.count >= 60) {
    return NextResponse.json({ range: null });
  }
  rateMap.set(ip, {
    count: (rec && now - rec.firstAt < 60_000 ? rec.count : 0) + 1,
    firstAt: rec && now - rec.firstAt < 60_000 ? rec.firstAt : now,
  });

  const { searchParams } = req.nextUrl;
  const subcategoria = searchParams.get("subcategoria");
  const condicao     = searchParams.get("condicao");
  const marca        = searchParams.get("marca") ?? undefined;

  if (!subcategoria || !condicao) {
    return NextResponse.json({ range: null });
  }

  const range = await getPriceRange(subcategoria, condicao, marca);
  return NextResponse.json({ range });
}
