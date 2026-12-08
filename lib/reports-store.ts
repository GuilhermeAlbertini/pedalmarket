import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Report } from "@/types";

function toDb(report: Report) {
  return {
    id: report.id,
    listing_id: report.listingId,
    reason: report.reason,
    detail: report.detail ?? null,
    reported_at: report.reportedAt,
    reporter_ip: report.reporterIp,
    reporter_ip_source: report.reporterIpSource,
    status: report.status,
  };
}

function fromDb(row: Record<string, unknown>): Report {
  return {
    id: row.id as string,
    listingId: row.listing_id as string,
    reason: row.reason as Report["reason"],
    detail: (row.detail as string) ?? undefined,
    reportedAt: row.reported_at as string,
    reporterIp: row.reporter_ip as string,
    reporterIpSource: row.reporter_ip_source as Report["reporterIpSource"],
    status: row.status as Report["status"],
  };
}

export async function readReports(): Promise<Report[]> {
  try {
    const { data } = await supabaseAdmin
      .from("reports")
      .select("*")
      .order("reported_at", { ascending: false });
    return (data ?? []).map(fromDb);
  } catch {
    return [];
  }
}

export async function appendReport(report: Report): Promise<void> {
  await supabaseAdmin.from("reports").insert(toDb(report));
}

export async function updateReportStatus(
  id: string,
  status: Report["status"]
): Promise<void> {
  await supabaseAdmin.from("reports").update({ status }).eq("id", id);
}
