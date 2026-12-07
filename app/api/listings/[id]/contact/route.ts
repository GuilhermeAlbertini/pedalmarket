import { NextRequest, NextResponse } from "next/server";
import { listings as mockListings } from "@/lib/data/listings";
import { getListingById, LISTING_ID_REGEX } from "@/lib/store";

const CONTACT_MAX = 20;
const CONTACT_WINDOW_MS = 60_000;
const contactAttempts = new Map<string, { count: number; firstAt: number }>();

function getClientIp(req: NextRequest): string {
  // Note: X-Forwarded-For is client-controlled without a trusted reverse proxy.
  // Replace with Upstash Rate Limit in production for reliable enforcement.
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(req);
  const now = Date.now();

  const rec = contactAttempts.get(ip);
  if (rec) {
    if (now - rec.firstAt < CONTACT_WINDOW_MS && rec.count >= CONTACT_MAX) {
      return NextResponse.json(
        { error: "Muitas requisições. Tente novamente em 1 minuto." },
        { status: 429 }
      );
    }
    if (now - rec.firstAt >= CONTACT_WINDOW_MS) contactAttempts.delete(ip);
  }
  contactAttempts.set(ip, {
    count: (contactAttempts.get(ip)?.count ?? 0) + 1,
    firstAt: contactAttempts.get(ip)?.firstAt ?? now,
  });

  const { id } = await params;

  if (!LISTING_ID_REGEX.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const listing = mockListings.find((l) => l.id === id) ?? await getListingById(id);
  if (!listing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(
    { whatsapp: listing.whatsapp },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}
