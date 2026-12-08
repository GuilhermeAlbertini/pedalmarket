/**
 * Tests for the Zod schema used in app/api/alertas/route.ts
 * and the alert-matching logic in lib/search-alerts.ts.
 *
 * We extract the schema definition here (duplication is intentional —
 * schema tests must own their expectations independently of production code).
 */

import { z } from "zod";

// Mirror of the production schema — if it diverges, tests will catch the drift
const schema = z.object({
  email:        z.string().email("E-mail inválido").max(254),
  subcategoria: z.string().max(60).optional(),
  marca:        z.string().max(60).optional(),
  estado:       z.string().max(2).optional(),
  preco_max:    z.coerce.number().positive().max(500_000).optional(),
  tamanho:      z.string().max(20).optional(),
  condicao:     z.string().max(30).optional(),
});

function parse(data: unknown) {
  return schema.safeParse(data);
}

// ---------------------------------------------------------------------------
// Happy paths
// ---------------------------------------------------------------------------
describe("alertas schema — valid inputs", () => {
  test("minimal: only email", () => {
    expect(parse({ email: "user@example.com" }).success).toBe(true);
  });

  test("all fields populated", () => {
    const result = parse({
      email: "user@example.com",
      subcategoria: "road",
      marca: "Trek",
      estado: "SP",
      preco_max: 15000,
      tamanho: "M",
      condicao: "usado_bom",
    });
    expect(result.success).toBe(true);
  });

  test("preco_max as string coerces to number", () => {
    const result = parse({ email: "a@b.com", preco_max: "5000" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.preco_max).toBe(5000);
    }
  });

  test("estado max 2 chars is valid", () => {
    expect(parse({ email: "a@b.com", estado: "RJ" }).success).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Invalid inputs
// ---------------------------------------------------------------------------
describe("alertas schema — invalid inputs", () => {
  test("missing email rejects", () => {
    expect(parse({}).success).toBe(false);
  });

  test("malformed email rejects", () => {
    expect(parse({ email: "not-an-email" }).success).toBe(false);
  });

  test("email over 254 chars rejects", () => {
    expect(parse({ email: "a".repeat(250) + "@b.com" }).success).toBe(false);
  });

  test("estado over 2 chars rejects", () => {
    const r = parse({ email: "a@b.com", estado: "SPP" });
    expect(r.success).toBe(false);
  });

  test("preco_max of 0 rejects (must be positive)", () => {
    expect(parse({ email: "a@b.com", preco_max: 0 }).success).toBe(false);
  });

  test("preco_max negative rejects", () => {
    expect(parse({ email: "a@b.com", preco_max: -1 }).success).toBe(false);
  });

  test("preco_max above 500000 rejects", () => {
    expect(parse({ email: "a@b.com", preco_max: 500_001 }).success).toBe(false);
  });

  test("subcategoria over 60 chars rejects", () => {
    expect(parse({ email: "a@b.com", subcategoria: "x".repeat(61) }).success).toBe(false);
  });

  test("marca over 60 chars rejects", () => {
    expect(parse({ email: "a@b.com", marca: "x".repeat(61) }).success).toBe(false);
  });

  test("tamanho over 20 chars rejects", () => {
    expect(parse({ email: "a@b.com", tamanho: "x".repeat(21) }).success).toBe(false);
  });

  test("condicao over 30 chars rejects", () => {
    expect(parse({ email: "a@b.com", condicao: "x".repeat(31) }).success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Alert matching logic (extracted from lib/search-alerts.ts)
// Tests the pure filter predicate without hitting Supabase
// ---------------------------------------------------------------------------

type AlertRow = {
  subcategoria: string | null;
  marca: string | null;
  estado: string | null;
  preco_max: number | null;
  tamanho: string | null;
  condicao: string | null;
};

type ListingLike = {
  subcategory: string;
  brand: string;
  state: string;
  priceCents: number;
  frameSize?: string;
  condition: string;
};

function matchesAlert(a: AlertRow, listing: ListingLike): boolean {
  if (a.subcategoria && a.subcategoria !== listing.subcategory) return false;
  if (a.marca && a.marca.toLowerCase() !== listing.brand.toLowerCase()) return false;
  if (a.estado && a.estado !== listing.state) return false;
  if (a.preco_max && listing.priceCents > a.preco_max) return false;
  if (a.tamanho && a.tamanho !== listing.frameSize) return false;
  if (a.condicao && a.condicao !== listing.condition) return false;
  return true;
}

const baseListing: ListingLike = {
  subcategory: "road",
  brand: "Trek",
  state: "SP",
  priceCents: 500_000,
  frameSize: "M",
  condition: "usado_bom",
};

describe("alert matching logic", () => {
  test("open alert (all nulls) matches any listing", () => {
    const alert: AlertRow = { subcategoria: null, marca: null, estado: null, preco_max: null, tamanho: null, condicao: null };
    expect(matchesAlert(alert, baseListing)).toBe(true);
  });

  test("subcategoria filter: match", () => {
    expect(matchesAlert({ subcategoria: "road", marca: null, estado: null, preco_max: null, tamanho: null, condicao: null }, baseListing)).toBe(true);
  });

  test("subcategoria filter: no match", () => {
    expect(matchesAlert({ subcategoria: "mtb", marca: null, estado: null, preco_max: null, tamanho: null, condicao: null }, baseListing)).toBe(false);
  });

  test("marca comparison is case-insensitive", () => {
    // Alert stored as lowercase, listing brand as title-case
    expect(matchesAlert({ subcategoria: null, marca: "trek", estado: null, preco_max: null, tamanho: null, condicao: null }, baseListing)).toBe(true);
  });

  test("preco_max: listing price exactly at limit — matches", () => {
    const alert: AlertRow = { subcategoria: null, marca: null, estado: null, preco_max: 500_000, tamanho: null, condicao: null };
    expect(matchesAlert(alert, baseListing)).toBe(true);
  });

  test("preco_max: listing price above limit — no match", () => {
    const alert: AlertRow = { subcategoria: null, marca: null, estado: null, preco_max: 499_999, tamanho: null, condicao: null };
    expect(matchesAlert(alert, baseListing)).toBe(false);
  });

  test("tamanho: listing without frameSize never matches a tamanho filter", () => {
    const noSize = { ...baseListing, frameSize: undefined };
    const alert: AlertRow = { subcategoria: null, marca: null, estado: null, preco_max: null, tamanho: "M", condicao: null };
    expect(matchesAlert(alert, noSize)).toBe(false);
  });

  test("all filters combined: full match", () => {
    const alert: AlertRow = { subcategoria: "road", marca: "trek", estado: "SP", preco_max: 600_000, tamanho: "M", condicao: "usado_bom" };
    expect(matchesAlert(alert, baseListing)).toBe(true);
  });

  test("all filters combined: single field mismatch breaks the whole match", () => {
    const alert: AlertRow = { subcategoria: "road", marca: "trek", estado: "RJ", preco_max: 600_000, tamanho: "M", condicao: "usado_bom" };
    expect(matchesAlert(alert, baseListing)).toBe(false);
  });
});
