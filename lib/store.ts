import { createHash } from "crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { registerSerial } from "@/lib/serial-registry";
import type { Listing } from "@/types";

export const LISTING_ID_REGEX = /^(?:\d+|s-\d+-[a-f0-9]{8,})$/;

export type StoredListing = Listing & {
  status: "pending" | "published" | "rejected";
  consentTimestamp: string;
  consentTermsVersion: string;
  consentIp: string;
  ownerCpf: string;
  ownershipDeclaredAt: string;
  submitterIp: string;
  submitterIpSource: "x-real-ip" | "x-forwarded-for" | "unknown";
};

type ConsentPayload = {
  timestamp: string;
  termsVersion: string;
  ip: string;
  ownerCpf: string;
  ownershipDeclaredAt: string;
  submitterIp: string;
  submitterIpSource: "x-real-ip" | "x-forwarded-for" | "unknown";
};

function toDb(listing: Listing) {
  return {
    id: listing.id,
    title: listing.title,
    description: listing.description,
    listing_group: listing.group,
    subcategory: listing.subcategory,
    brand: listing.brand,
    model: listing.model,
    year: listing.year,
    frame_size: listing.frameSize ?? null,
    frame_material: listing.frameMaterial ?? null,
    groupset: listing.groupset ?? null,
    groupset_tier: listing.groupsetTier ?? null,
    drivetrain_speeds: listing.drivetrainSpeeds ?? null,
    wheelset: listing.wheelset ?? null,
    brake_type: listing.brakeType ?? null,
    wheel_diameter: listing.wheelDiameter ?? null,
    suspension_type: listing.suspensionType ?? null,
    serial_number: listing.serialNumber ?? null,
    accepts_trade: listing.acceptsTrade ?? false,
    negotiable: listing.negotiable ?? false,
    accepts_call: listing.acceptsCall ?? false,
    contact_email: listing.contactEmail ?? null,
    price_cents: listing.priceCents,
    condition: listing.condition,
    city: listing.city,
    state: listing.state,
    photos: listing.photos,
    whatsapp: listing.whatsapp,
    plan: listing.plan,
    created_at: listing.createdAt,
  };
}

function fromDb(row: Record<string, unknown>): Listing {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    group: row.listing_group as string,
    subcategory: row.subcategory as string,
    brand: row.brand as string,
    model: row.model as string,
    year: row.year as number,
    frameSize: (row.frame_size as string) ?? undefined,
    frameMaterial: (row.frame_material as Listing["frameMaterial"]) ?? undefined,
    groupset: (row.groupset as string) ?? undefined,
    groupsetTier: (row.groupset_tier as Listing["groupsetTier"]) ?? undefined,
    drivetrainSpeeds: (row.drivetrain_speeds as Listing["drivetrainSpeeds"]) ?? undefined,
    wheelset: (row.wheelset as string) ?? undefined,
    brakeType: (row.brake_type as Listing["brakeType"]) ?? undefined,
    wheelDiameter: (row.wheel_diameter as Listing["wheelDiameter"]) ?? undefined,
    suspensionType: (row.suspension_type as Listing["suspensionType"]) ?? undefined,
    serialNumber: (row.serial_number as string) ?? undefined,
    acceptsTrade: (row.accepts_trade as boolean) ?? undefined,
    negotiable: (row.negotiable as boolean) ?? undefined,
    acceptsCall: (row.accepts_call as boolean) || undefined,
    contactEmail: (row.contact_email as string) ?? undefined,
    priceCents: row.price_cents as number,
    condition: row.condition as Listing["condition"],
    city: row.city as string,
    state: row.state as string,
    photos: row.photos as string[],
    whatsapp: row.whatsapp as string,
    createdAt: row.created_at as string,
    plan: row.plan as Listing["plan"],
  };
}

function fromDbToStored(row: Record<string, unknown>): StoredListing {
  return {
    ...fromDb(row),
    status: row.status as StoredListing["status"],
    consentTimestamp: "",
    consentTermsVersion: "",
    consentIp: "",
    ownerCpf: "",
    ownershipDeclaredAt: "",
    submitterIp: "",
    submitterIpSource: "unknown",
  };
}

export async function readSubmitted(): Promise<StoredListing[]> {
  try {
    const { data } = await supabaseAdmin
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []).map(fromDbToStored);
  } catch {
    return [];
  }
}

export async function appendListing(
  listing: Listing,
  consent: ConsentPayload
): Promise<void> {
  const { error } = await supabaseAdmin.from("listings").insert(toDb(listing));
  if (error) throw new Error(error.message);

  // Register serial in permanent log (non-blocking — failure doesn't abort the listing)
  if (listing.serialNumber) {
    registerSerial(listing).catch((e) => console.error("[serial-registry]", e));
  }

  const cpfHash = createHash("sha256")
    .update(consent.ownerCpf + process.env.APP_CPF_SALT!)
    .digest("hex");

  await supabaseAdmin.from("listing_consent_audit").insert({
    listing_id: listing.id,
    owner_cpf_hash: cpfHash,
    submitter_ip: consent.submitterIp,
    submitter_ip_source: consent.submitterIpSource,
    consent_timestamp: consent.timestamp,
    terms_version: consent.termsVersion,
    consent_ip: consent.ip,
    ownership_declared_at: consent.ownershipDeclaredAt,
  });
}

export async function updateStatus(
  id: string,
  status: StoredListing["status"]
): Promise<void> {
  await supabaseAdmin
    .from("listings")
    .update({
      status,
      ...(status === "published" ? { published_at: new Date().toISOString() } : {}),
    })
    .eq("id", id);
}

export async function deleteListing(id: string): Promise<void> {
  await supabaseAdmin.from("listing_consent_audit").delete().eq("listing_id", id);
  await supabaseAdmin.from("listings").delete().eq("id", id);
}

export async function getAllListings(): Promise<Listing[]> {
  try {
    const { data, error } = await supabaseAdmin
      .from("listings")
      .select("*")
      .eq("status", "published")
      .eq("listing_group", "bikes")
      .order("plan", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data.map(fromDb);
  } catch {
    return [];
  }
}

export async function getListingById(id: string): Promise<Listing | undefined> {
  if (!id.startsWith("s-")) return undefined;
  try {
    const { data } = await supabaseAdmin
      .from("listings")
      .select("*")
      .eq("id", id)
      .eq("status", "published")
      .single();
    return data ? fromDb(data) : undefined;
  } catch {
    return undefined;
  }
}

export async function anonymizeUserData(cpfHash: string): Promise<void> {
  const { data: auditRows } = await supabaseAdmin
    .from("listing_consent_audit")
    .select("listing_id")
    .eq("owner_cpf_hash", cpfHash);

  const listingIds = (auditRows ?? []).map((r: { listing_id: string }) => r.listing_id);

  if (listingIds.length > 0) {
    await supabaseAdmin
      .from("listings")
      .update({
        title: "[anúncio removido]",
        description: "[removido por solicitação do titular — LGPD Art. 18]",
        whatsapp: "00000000000",
        contact_email: null,
      })
      .in("id", listingIds);
  }

  await supabaseAdmin
    .from("listing_consent_audit")
    .delete()
    .eq("owner_cpf_hash", cpfHash);

  await supabaseAdmin
    .from("seller_profiles")
    .delete()
    .eq("cpf_hash", cpfHash);
}
