import fs from "fs";
import path from "path";
import type { Report } from "@/types";

const REPORTS_PATH = path.join(process.cwd(), "data", "reports.json");

function ensureDir() {
  const dir = path.dirname(REPORTS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function readReports(): Report[] {
  ensureDir();
  if (!fs.existsSync(REPORTS_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(REPORTS_PATH, "utf-8")) as Report[];
  } catch {
    return [];
  }
}

export function writeReports(reports: Report[]): void {
  ensureDir();
  fs.writeFileSync(REPORTS_PATH, JSON.stringify(reports, null, 2), "utf-8");
}

export function appendReport(report: Report): void {
  const all = readReports();
  all.push(report);
  writeReports(all);
}

export function updateReportStatus(id: string, status: Report["status"]): void {
  const all = readReports();
  const idx = all.findIndex((r) => r.id === id);
  if (idx !== -1) {
    all[idx].status = status;
    writeReports(all);
  }
}
