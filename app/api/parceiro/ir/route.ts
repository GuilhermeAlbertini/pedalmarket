import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

function getIp(req: NextRequest): string {
  const full = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")?.trim()
    ?? "unknown";
  // Store only first 3 octets (LGPD — truncate last octet)
  const parts = full.split(".");
  return parts.length === 4 ? parts.slice(0, 3).join(".") : full;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = req.nextUrl;
  const partnerId = searchParams.get("to");
  const source = searchParams.get("source") ?? "directory";
  const fromListing = searchParams.get("from");

  if (!partnerId) {
    return NextResponse.redirect(new URL("/lojas", req.url));
  }

  const { data: partner } = await supabaseAdmin
    .from("partner_businesses")
    .select("whatsapp, name")
    .eq("id", partnerId)
    .eq("status", "active")
    .single();

  if (!partner?.whatsapp) {
    return NextResponse.redirect(new URL("/lojas", req.url));
  }

  // Track lead (non-blocking)
  void supabaseAdmin.from("partner_leads").insert({
    partner_id: partnerId,
    source_type: source,
    source_id: fromListing ?? null,
    ip_prefix: getIp(req),
  });

  const wa = (partner.whatsapp as string).replace(/\D/g, "");
  const msg = encodeURIComponent(
    `Olá ${partner.name as string}! Encontrei vocês no PedalMarket e tenho interesse nos serviços de vocês.`
  );
  return NextResponse.redirect(`https://wa.me/55${wa}?text=${msg}`);
}
