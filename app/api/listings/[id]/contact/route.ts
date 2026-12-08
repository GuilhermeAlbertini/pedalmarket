import { NextRequest, NextResponse } from "next/server";
import { getListingById, LISTING_ID_REGEX } from "@/lib/store";
import { contactLimit, checkLimit } from "@/lib/rate-limit";

function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(req);

  if (!(await checkLimit(contactLimit, `contact:${ip}`))) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto." },
      { status: 429 }
    );
  }

  const { id } = await params;

  if (!LISTING_ID_REGEX.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const listing = await getListingById(id);
  if (!listing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(
    { whatsapp: listing.whatsapp, acceptsCall: listing.acceptsCall ?? false },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}
