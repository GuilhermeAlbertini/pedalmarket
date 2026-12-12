import { NextRequest } from "next/server";

jest.mock("stripe");
jest.mock("@/lib/store");

const mockSessionCreate = jest.fn();

// eslint-disable-next-line @typescript-eslint/no-require-imports
const StripeMock = require("stripe") as jest.Mock;
StripeMock.mockImplementation(() => ({
  checkout: { sessions: { create: mockSessionCreate } },
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getListingById } = require("@/lib/store") as { getListingById: jest.Mock };

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { POST } = require("@/app/api/checkout/route") as {
  POST: (req: NextRequest) => Promise<Response>;
};

function makeRequest(body: unknown): NextRequest {
  return new NextRequest("http://localhost/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const VALID_ID = "s-1000000-abcdef1234";
const BASE_LISTING = { id: VALID_ID, title: "Trek Madone SL 6", plan: "free" };

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  jest.clearAllMocks();
  process.env = { ...ORIGINAL_ENV };
  StripeMock.mockImplementation(() => ({
    checkout: { sessions: { create: mockSessionCreate } },
  }));
});

describe("POST /api/checkout", () => {
  it("returns 503 when STRIPE_SECRET_KEY is not set", async () => {
    delete process.env.STRIPE_SECRET_KEY;
    const res = await POST(makeRequest({ listingId: VALID_ID, plan: "featured" }));
    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.error).toMatch(/não configurados/i);
  });

  it("returns 422 for invalid plan value (free not allowed)", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    const res = await POST(makeRequest({ listingId: VALID_ID, plan: "free" }));
    expect(res.status).toBe(422);
  });

  it("returns 404 when listing not found", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    getListingById.mockResolvedValue(undefined);
    const res = await POST(makeRequest({ listingId: VALID_ID, plan: "featured" }));
    expect(res.status).toBe(404);
    const json = await res.json();
    expect(json.error).toMatch(/não encontrado/i);
  });

  it("returns 409 when listing already has that plan", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    getListingById.mockResolvedValue({ ...BASE_LISTING, plan: "featured" });
    const res = await POST(makeRequest({ listingId: VALID_ID, plan: "featured" }));
    expect(res.status).toBe(409);
    const json = await res.json();
    expect(json.error).toMatch(/plano já ativo/i);
  });

  it("returns { url } on success", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    getListingById.mockResolvedValue(BASE_LISTING);
    mockSessionCreate.mockResolvedValue({ url: "https://checkout.stripe.com/pay/cs_test_abc" });
    const res = await POST(makeRequest({ listingId: VALID_ID, plan: "featured" }));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.url).toBe("https://checkout.stripe.com/pay/cs_test_abc");
  });

  it("returns 500 when Stripe throws", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    getListingById.mockResolvedValue(BASE_LISTING);
    mockSessionCreate.mockRejectedValue(new Error("Stripe error"));
    const res = await POST(makeRequest({ listingId: VALID_ID, plan: "store" }));
    expect(res.status).toBe(500);
  });
});
