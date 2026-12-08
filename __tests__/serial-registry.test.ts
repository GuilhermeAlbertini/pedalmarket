/**
 * Tests for lib/serial-registry.ts
 * Pure-function coverage + mocked Supabase for async paths.
 */

// Mock supabaseAdmin before importing the module under test
const mockFrom = jest.fn();
jest.mock("@/lib/supabase-admin", () => ({
  supabaseAdmin: { from: mockFrom },
}));

import { normalizeSerial, checkSerialAvailable } from "@/lib/serial-registry";

// ---------------------------------------------------------------------------
// normalizeSerial — pure function
// ---------------------------------------------------------------------------
describe("normalizeSerial", () => {
  test("uppercases the input", () => {
    expect(normalizeSerial("abc123")).toBe("ABC123");
  });

  test("strips spaces", () => {
    expect(normalizeSerial("WTU 123 456")).toBe("WTU123456");
  });

  test("strips hyphens", () => {
    expect(normalizeSerial("WTU-123-456")).toBe("WTU123456");
  });

  test("strips both spaces and hyphens", () => {
    expect(normalizeSerial("wtu - 123 - 456")).toBe("WTU123456");
  });

  test("returns empty string for empty input", () => {
    expect(normalizeSerial("")).toBe("");
  });

  test("does not strip other special chars (passthrough)", () => {
    // Serial numbers can contain slashes or dots on some brands
    expect(normalizeSerial("WTU/123.456")).toBe("WTU/123.456");
  });

  test("idempotent — normalizing twice gives same result", () => {
    const once = normalizeSerial("wtu-123 456");
    expect(normalizeSerial(once)).toBe(once);
  });
});

// ---------------------------------------------------------------------------
// checkSerialAvailable — mocked Supabase
// ---------------------------------------------------------------------------

function buildChain(result: { data: unknown }) {
  const chain: Record<string, unknown> = {};
  const methods = ["select", "not", "in", "order"];
  for (const m of methods) {
    chain[m] = jest.fn(() => chain);
  }
  // terminal: awaiting the chain resolves to result
  (chain as unknown as Promise<unknown>) /* silence TS */;
  // Make the chain thenable so await works
  Object.assign(chain, {
    then: (resolve: (v: unknown) => void) => Promise.resolve(result).then(resolve),
    catch: (reject: (e: unknown) => void) => Promise.resolve(result).catch(reject),
  });
  return chain;
}

beforeEach(() => {
  mockFrom.mockReset();
});

describe("checkSerialAvailable", () => {
  test("returns available:true when db returns null data", async () => {
    mockFrom.mockReturnValue(buildChain({ data: null }));
    const result = await checkSerialAvailable("WTU123");
    expect(result).toEqual({ available: true });
  });

  test("returns available:true when db returns empty array", async () => {
    mockFrom.mockReturnValue(buildChain({ data: [] }));
    const result = await checkSerialAvailable("WTU123");
    expect(result).toEqual({ available: true });
  });

  test("returns available:false when normalised serial matches a row", async () => {
    mockFrom.mockReturnValue(buildChain({
      data: [
        { id: "listing-abc", serial_number: "WTU123" },
        { id: "listing-xyz", serial_number: "OTHER999" },
      ],
    }));
    const result = await checkSerialAvailable("WTU123");
    expect(result).toEqual({ available: false, listingId: "listing-abc" });
  });

  test("normalises both sides before comparing (spaces, case)", async () => {
    mockFrom.mockReturnValue(buildChain({
      data: [{ id: "listing-def", serial_number: "wtu - 123" }],
    }));
    // Input has uppercase and no spaces — should still match after normalisation
    const result = await checkSerialAvailable("WTU123");
    expect(result).toEqual({ available: false, listingId: "listing-def" });
  });

  test("does NOT match when normalised result is empty string", async () => {
    // A row with null/undefined serial_number normalises to ""
    mockFrom.mockReturnValue(buildChain({
      data: [{ id: "listing-empty", serial_number: null }],
    }));
    const result = await checkSerialAvailable("WTU123");
    expect(result).toEqual({ available: true });
  });

  test("short serial (<3 chars) still queries — guard is in the API layer", async () => {
    // The lib function itself does not enforce min length; the API route does.
    mockFrom.mockReturnValue(buildChain({ data: [] }));
    const result = await checkSerialAvailable("AB");
    expect(result).toEqual({ available: true });
  });
});
