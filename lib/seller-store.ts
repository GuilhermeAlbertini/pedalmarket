import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Listing } from "@/types";

export type SellerProfile = {
  publicId: string;
  memberSince: string;
  publishedCount: number;
  identityVerified: true;
};

export type SellerListing = Pick<
  Listing,
  | "id" | "title" | "brand" | "model" | "year"
  | "priceCents" | "condition" | "city" | "state"
  | "photos" | "createdAt" | "plan"
> & { frameSize?: string };

function generatePublicId(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function getOrCreateSellerProfile(cpfHash: string): Promise<string> {
  const { data: existing } = await supabaseAdmin
    .from("seller_profiles")
    .select("public_id")
    .eq("cpf_hash", cpfHash)
    .single();

  if (existing?.public_id) return existing.public_id;

  const publicId = generatePublicId();
  await supabaseAdmin.from("seller_profiles").insert({ public_id: publicId, cpf_hash: cpfHash });
  return publicId;
}

export async function getSellerByPublicId(publicId: string): Promise<{
  profile: SellerProfile;
  listings: SellerListing[];
} | null> {
  const { data: sp } = await supabaseAdmin
    .from("seller_profiles")
    .select("cpf_hash, created_at")
    .eq("public_id", publicId)
    .single();

  if (!sp) return null;

  const { data: auditRows } = await supabaseAdmin
    .from("listing_consent_audit")
    .select("listing_id")
    .eq("owner_cpf_hash", sp.cpf_hash);

  if (!auditRows || auditRows.length === 0) {
    return {
      profile: {
        publicId,
        memberSince: sp.created_at,
        publishedCount: 0,
        identityVerified: true,
      },
      listings: [],
    };
  }

  const listingIds = auditRows.map((r) => r.listing_id as string);

  const { data: listings } = await supabaseAdmin
    .from("listings")
    .select("id, title, brand, model, year, price_cents, condition, city, state, photos, created_at, plan, frame_size, status")
    .in("id", listingIds)
    .eq("status", "published")
    .order("created_at", { ascending: false });

  const memberSince =
    listings && listings.length > 0
      ? [...listings].sort((a, b) => new Date(a.created_at as string).getTime() - new Date(b.created_at as string).getTime())[0].created_at as string
      : sp.created_at;

  const mapped: SellerListing[] = (listings ?? []).map((r) => ({
    id: r.id as string,
    title: r.title as string,
    brand: r.brand as string,
    model: r.model as string,
    year: r.year as number,
    priceCents: r.price_cents as number,
    condition: r.condition as Listing["condition"],
    city: r.city as string,
    state: r.state as string,
    photos: r.photos as string[],
    createdAt: r.created_at as string,
    plan: r.plan as Listing["plan"],
    frameSize: r.frame_size as string | undefined,
  }));

  return {
    profile: {
      publicId,
      memberSince,
      publishedCount: mapped.length,
      identityVerified: true,
    },
    listings: mapped,
  };
}

export async function getSellerPublicIdByListingId(listingId: string): Promise<string | null> {
  const { data: audit } = await supabaseAdmin
    .from("listing_consent_audit")
    .select("owner_cpf_hash")
    .eq("listing_id", listingId)
    .single();

  if (!audit?.owner_cpf_hash) return null;

  const { data: sp } = await supabaseAdmin
    .from("seller_profiles")
    .select("public_id")
    .eq("cpf_hash", audit.owner_cpf_hash)
    .single();

  return sp?.public_id ?? null;
}
