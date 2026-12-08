/**
 * Tests for confirmAlert / unsubscribeAlert token-handling logic.
 * Critical: Supabase UPDATE on 0 rows must NOT return true (BUG-003 regression).
 */

const mockFrom = jest.fn();
jest.mock("@/lib/supabase-admin", () => ({
  supabaseAdmin: { from: mockFrom },
}));

import { confirmAlert, unsubscribeAlert } from "@/lib/search-alerts";

function buildChain(result: { data: unknown; error: unknown }) {
  const chain: Record<string, unknown> = {};
  for (const m of ["update", "delete", "eq", "select", "not", "in", "order", "insert", "filter"]) {
    chain[m] = jest.fn(() => chain);
  }
  Object.assign(chain, {
    then: (resolve: (v: unknown) => void) => Promise.resolve(result).then(resolve),
    catch: (reject: (e: unknown) => void) => Promise.resolve(result).catch(reject),
  });
  return chain;
}

beforeEach(() => mockFrom.mockReset());

// ---------------------------------------------------------------------------
// confirmAlert
// ---------------------------------------------------------------------------
describe("confirmAlert", () => {
  test("returns true when update affects 1 row", async () => {
    mockFrom.mockReturnValue(buildChain({ data: [{ id: "uuid-1" }], error: null }));
    expect(await confirmAlert("valid-token")).toBe(true);
  });

  test("returns false when token not found (data empty array) — BUG-003 regression", async () => {
    mockFrom.mockReturnValue(buildChain({ data: [], error: null }));
    expect(await confirmAlert("invented-token")).toBe(false);
  });

  test("returns false when already confirmed (eq('confirmed', false) matches nothing)", async () => {
    // Supabase returns empty array when no rows match the WHERE clause
    mockFrom.mockReturnValue(buildChain({ data: [], error: null }));
    expect(await confirmAlert("already-confirmed-token")).toBe(false);
  });

  test("returns false when db returns error", async () => {
    mockFrom.mockReturnValue(buildChain({ data: null, error: { message: "db error" } }));
    expect(await confirmAlert("any-token")).toBe(false);
  });

  test("returns false when data is null", async () => {
    mockFrom.mockReturnValue(buildChain({ data: null, error: null }));
    expect(await confirmAlert("any-token")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// unsubscribeAlert
// ---------------------------------------------------------------------------
describe("unsubscribeAlert", () => {
  test("returns true when delete affects 1 row", async () => {
    mockFrom.mockReturnValue(buildChain({ data: [{ id: "uuid-1" }], error: null }));
    expect(await unsubscribeAlert("valid-unsub-token")).toBe(true);
  });

  test("returns false when token not found — BUG-004 regression", async () => {
    mockFrom.mockReturnValue(buildChain({ data: [], error: null }));
    expect(await unsubscribeAlert("invented-token")).toBe(false);
  });

  test("returns false on db error", async () => {
    mockFrom.mockReturnValue(buildChain({ data: null, error: { message: "db error" } }));
    expect(await unsubscribeAlert("any-token")).toBe(false);
  });
});
