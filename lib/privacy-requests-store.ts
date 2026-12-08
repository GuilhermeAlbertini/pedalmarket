import { supabaseAdmin } from "@/lib/supabase-admin";
import type { PrivacyRequest } from "@/types";

function toDb(request: PrivacyRequest) {
  return {
    id: request.id,
    type: request.type,
    email: request.email,
    detail: request.detail ?? null,
    requested_at: request.requestedAt,
    requester_ip: request.requesterIp,
    status: request.status,
  };
}

function fromDb(row: Record<string, unknown>): PrivacyRequest {
  return {
    id: row.id as string,
    type: row.type as PrivacyRequest["type"],
    email: row.email as string,
    detail: (row.detail as string) ?? undefined,
    requestedAt: row.requested_at as string,
    requesterIp: row.requester_ip as string,
    status: row.status as PrivacyRequest["status"],
  };
}

export async function readPrivacyRequests(): Promise<PrivacyRequest[]> {
  try {
    const { data } = await supabaseAdmin
      .from("privacy_requests")
      .select("*")
      .order("requested_at", { ascending: false });
    return (data ?? []).map(fromDb);
  } catch {
    return [];
  }
}

export async function appendPrivacyRequest(request: PrivacyRequest): Promise<void> {
  await supabaseAdmin.from("privacy_requests").insert(toDb(request));
}

export async function updatePrivacyRequestStatus(
  id: string,
  status: PrivacyRequest["status"]
): Promise<void> {
  await supabaseAdmin
    .from("privacy_requests")
    .update({ status })
    .eq("id", id);
}

export function getWorkdayDeadline(isoDate: string, days = 15): Date {
  const date = new Date(isoDate);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    const dow = date.getDay();
    if (dow !== 0 && dow !== 6) added++;
  }
  return date;
}
