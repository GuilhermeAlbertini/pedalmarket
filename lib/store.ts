import fs from "fs";
import path from "path";
import type { Listing } from "@/types";
import { listings as mockListings } from "@/lib/data/listings";

export const LISTING_ID_REGEX = /^(?:\d+|s-\d+-[a-f0-9]{8,})$/;

export type StoredListing = Listing & {
  status: "pending" | "published" | "rejected";
  consentTimestamp: string;        // ISO 8601
  consentTermsVersion: string;     // ex: "2026-12"
  consentIp: string;
  ownerCpf: string;                // NUNCA exposto publicamente
  ownershipDeclaredAt: string;     // ISO timestamp da declaração
  submitterIp: string;
  submitterIpSource: "x-real-ip" | "x-forwarded-for" | "unknown";
};

const STORE_PATH = path.join(process.cwd(), "data", "submitted.json");

function ensureDir() {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function readSubmitted(): StoredListing[] {
  ensureDir();
  if (!fs.existsSync(STORE_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(STORE_PATH, "utf-8")) as StoredListing[];
  } catch {
    return [];
  }
}

export function writeSubmitted(listings: StoredListing[]): void {
  ensureDir();
  fs.writeFileSync(STORE_PATH, JSON.stringify(listings, null, 2), "utf-8");
}

type ConsentPayload = {
  timestamp: string;
  termsVersion: string;
  ip: string;
  ownerCpf: string;
  ownershipDeclaredAt: string;
  submitterIp: string;
  submitterIpSource: "x-real-ip" | "x-forwarded-for" | "unknown";
};

export function appendListing(listing: Listing, consent: ConsentPayload): void {
  const all = readSubmitted();
  all.push({
    ...listing,
    status: "pending",
    consentTimestamp: consent.timestamp,
    consentTermsVersion: consent.termsVersion,
    consentIp: consent.ip,
    ownerCpf: consent.ownerCpf,
    ownershipDeclaredAt: consent.ownershipDeclaredAt,
    submitterIp: consent.submitterIp,
    submitterIpSource: consent.submitterIpSource,
  });
  writeSubmitted(all);
}

export function updateStatus(
  id: string,
  status: StoredListing["status"]
): void {
  const all = readSubmitted();
  const idx = all.findIndex((l) => l.id === id);
  if (idx !== -1) {
    all[idx].status = status;
    writeSubmitted(all);
  }
}

export function getAllListings(): Listing[] {
  const published = readSubmitted()
    .filter((l) => l.status === "published" && l.group === "bikes")
    .map(({ status: _s, consentTimestamp: _ct, consentTermsVersion: _cv, consentIp: _ci, ownerCpf: _cpf, ownershipDeclaredAt: _od, submitterIp: _ip, submitterIpSource: _ips, ...listing }) => listing as Listing);
  return [...mockListings, ...published];
}

export function getListingById(id: string): Listing | undefined {
  if (!id.startsWith("s-")) {
    return mockListings.find((l) => l.id === id);
  }
  const found = readSubmitted().find(
    (l) => l.id === id && l.status === "published"
  );
  if (!found) return undefined;
  const { status: _s, consentTimestamp: _ct, consentTermsVersion: _cv, consentIp: _ci, ownerCpf: _cpf, ownershipDeclaredAt: _od, submitterIp: _ip, submitterIpSource: _ips, ...listing } = found;
  return listing as Listing;
}
