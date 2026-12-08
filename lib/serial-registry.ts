import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Listing } from "@/types";

export function normalizeSerial(raw: string): string {
  return raw.toUpperCase().replace(/[\s\-]/g, "");
}

export async function checkSerialAvailable(
  raw: string
): Promise<{ available: boolean; listingId?: string }> {
  const norm = normalizeSerial(raw);
  const { data } = await supabaseAdmin
    .from("listings")
    .select("id, serial_number")
    .not("serial_number", "is", null)
    .in("status", ["pending", "published"])
    .order("created_at", { ascending: false });

  if (!data) return { available: true };

  for (const row of data) {
    const rowNorm = normalizeSerial((row as { id: string; serial_number?: string }).serial_number ?? "");
    if (rowNorm === norm && rowNorm.length > 0) {
      return { available: false, listingId: (row as { id: string }).id };
    }
  }
  return { available: true };
}

export async function registerSerial(listing: Listing): Promise<void> {
  if (!listing.serialNumber) return;
  await supabaseAdmin.from("serial_registry").insert({
    serial_norm: normalizeSerial(listing.serialNumber),
    serial_raw: listing.serialNumber,
    listing_id: listing.id,
    brand: listing.brand,
    model: listing.model,
    year: listing.year,
  });
}

export type FlaggedSerial = {
  id: string;
  serial_norm: string;
  serial_raw: string | null;
  reported_by: string | null;
  report_source: string;
  bo_number: string | null;
  notes: string | null;
  status: "pending" | "confirmed" | "dismissed";
  created_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
};

export async function createSerialFlag(payload: {
  serial: string;
  bo_number?: string;
  notes?: string;
  reported_by?: string;
  report_source?: string;
}): Promise<void> {
  await supabaseAdmin.from("flagged_serials").insert({
    serial_norm: normalizeSerial(payload.serial),
    serial_raw: payload.serial,
    reported_by: payload.reported_by ?? null,
    report_source: payload.report_source ?? "user",
    bo_number: payload.bo_number ?? null,
    notes: payload.notes ?? null,
    status: "pending",
  });
}

export async function getPendingFlags(): Promise<FlaggedSerial[]> {
  const { data } = await supabaseAdmin
    .from("flagged_serials")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []) as FlaggedSerial[];
}

export async function resolveSerialFlag(
  id: string,
  resolution: "confirmed" | "dismissed",
  resolvedBy: string
): Promise<void> {
  // Read serial_norm BEFORE update to avoid TOCTOU race condition
  const { data: flag } = await supabaseAdmin
    .from("flagged_serials")
    .select("serial_norm")
    .eq("id", id)
    .single();

  await supabaseAdmin
    .from("flagged_serials")
    .update({
      status: resolution,
      resolved_at: new Date().toISOString(),
      resolved_by: resolvedBy,
    })
    .eq("id", id);

  // If confirmed, take down any active listing with this serial
  if (resolution === "confirmed") {

    if (flag?.serial_norm) {
      const { data: listings } = await supabaseAdmin
        .from("listings")
        .select("id, serial_number")
        .in("status", ["pending", "published"]);

      for (const row of listings ?? []) {
        const norm = normalizeSerial((row as { serial_number?: string }).serial_number ?? "");
        if (norm === flag.serial_norm && norm.length > 0) {
          await supabaseAdmin
            .from("listings")
            .update({ status: "rejected" })
            .eq("id", (row as { id: string }).id);
        }
      }
    }
  }
}
