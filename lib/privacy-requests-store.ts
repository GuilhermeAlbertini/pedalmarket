import fs from "fs";
import path from "path";
import type { PrivacyRequest } from "@/types";

const REQUESTS_PATH = path.join(process.cwd(), "data", "privacy-requests.json");

function ensureDir() {
  const dir = path.dirname(REQUESTS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function readPrivacyRequests(): PrivacyRequest[] {
  ensureDir();
  if (!fs.existsSync(REQUESTS_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(REQUESTS_PATH, "utf-8")) as PrivacyRequest[];
  } catch {
    return [];
  }
}

export function writePrivacyRequests(requests: PrivacyRequest[]): void {
  ensureDir();
  fs.writeFileSync(REQUESTS_PATH, JSON.stringify(requests, null, 2), "utf-8");
}

export function appendPrivacyRequest(request: PrivacyRequest): void {
  const all = readPrivacyRequests();
  all.push(request);
  writePrivacyRequests(all);
}

export function updatePrivacyRequestStatus(
  id: string,
  status: PrivacyRequest["status"]
): void {
  const all = readPrivacyRequests();
  const idx = all.findIndex((r) => r.id === id);
  if (idx !== -1) {
    all[idx].status = status;
    writePrivacyRequests(all);
  }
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
