// Mocking supabaseAdmin before importing store
const mockSelect = jest.fn();
const mockEq = jest.fn();
const mockIn = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();

// Chain builder: each method returns an object that exposes more methods
function makeChain() {
  const chain: Record<string, jest.Mock> = {};
  chain.select = jest.fn(() => chain);
  chain.eq = jest.fn(() => chain);
  chain.in = jest.fn(() => chain);
  chain.update = jest.fn(() => chain);
  chain.delete = jest.fn(() => chain);
  // Terminal: resolve with data
  (chain as unknown as Promise<{ data: unknown }>).then = undefined as unknown as typeof Promise.prototype.then;
  return chain;
}

// We track calls via a simple mock structure
type ChainResult = { data: { listing_id: string }[] | null };

let auditSelectResult: ChainResult = { data: [] };

const supabaseMock = {
  from: jest.fn((table: string) => {
    if (table === "listing_consent_audit") {
      return {
        select: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve(auditSelectResult)),
        })),
        delete: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      };
    }
    if (table === "listings") {
      return {
        update: jest.fn(() => ({
          in: jest.fn(() => Promise.resolve({ error: null })),
        })),
      };
    }
    if (table === "seller_profiles") {
      return {
        delete: jest.fn(() => ({
          eq: jest.fn(() => Promise.resolve({ error: null })),
        })),
      };
    }
    return {};
  }),
};

jest.mock("@/lib/supabase-admin", () => ({
  supabaseAdmin: supabaseMock,
}));

// Also mock serial-registry to avoid import errors
jest.mock("@/lib/serial-registry", () => ({
  registerSerial: jest.fn(),
  checkSerialAvailable: jest.fn(),
}));

import { anonymizeUserData } from "../lib/store";

describe("anonymizeUserData", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    auditSelectResult = { data: [] };
  });

  it("handles empty listing IDs gracefully (no update called)", async () => {
    auditSelectResult = { data: [] };
    await expect(anonymizeUserData("somehash")).resolves.toBeUndefined();

    // from("listings") should not have been called for update when no IDs
    const calls = supabaseMock.from.mock.calls.map((c: string[]) => c[0]);
    expect(calls).not.toContain("listings");
  });

  it("anonymizes listings when IDs are found", async () => {
    auditSelectResult = {
      data: [{ listing_id: "s-001" }, { listing_id: "s-002" }],
    };

    await expect(anonymizeUserData("somehash")).resolves.toBeUndefined();

    const calls = supabaseMock.from.mock.calls.map((c: string[]) => c[0]);
    expect(calls).toContain("listings");
    expect(calls).toContain("listing_consent_audit");
    expect(calls).toContain("seller_profiles");
  });

  it("deletes consent audit records regardless of listing count", async () => {
    auditSelectResult = { data: null };
    await expect(anonymizeUserData("emptyhash")).resolves.toBeUndefined();

    const calls = supabaseMock.from.mock.calls.map((c: string[]) => c[0]);
    expect(calls).toContain("listing_consent_audit");
    expect(calls).toContain("seller_profiles");
  });
});
