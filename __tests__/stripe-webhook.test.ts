import { NextRequest } from "next/server";

jest.mock("stripe");
jest.mock("@/lib/supabase-admin");

const mockConstructEvent = jest.fn();

// eslint-disable-next-line @typescript-eslint/no-require-imports
const StripeMock = require("stripe") as jest.Mock;
StripeMock.mockImplementation(() => ({
  webhooks: { constructEvent: mockConstructEvent },
}));

const mockEq = jest.fn();
const mockUpdate = jest.fn().mockReturnValue({ eq: mockEq });
const mockFrom = jest.fn().mockReturnValue({ update: mockUpdate });

jest.mock("@/lib/supabase-admin", () => ({
  supabaseAdmin: { from: (...args: unknown[]) => mockFrom(...args) },
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { POST } = require("@/app/api/stripe/webhook/route") as {
  POST: (req: NextRequest) => Promise<Response>;
};

function makeWebhookRequest(body: string, sig?: string): NextRequest {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (sig) headers["stripe-signature"] = sig;
  return new NextRequest("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers,
    body,
  });
}

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  jest.clearAllMocks();
  process.env = { ...ORIGINAL_ENV };
  mockUpdate.mockReturnValue({ eq: mockEq });
  mockFrom.mockReturnValue({ update: mockUpdate });
  StripeMock.mockImplementation(() => ({
    webhooks: { constructEvent: mockConstructEvent },
  }));
});

describe("POST /api/stripe/webhook", () => {
  it("returns { received: true } when env vars missing", async () => {
    delete process.env.STRIPE_SECRET_KEY;
    delete process.env.STRIPE_WEBHOOK_SECRET;
    const res = await POST(makeWebhookRequest("{}", "sig_test"));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.received).toBe(true);
  });

  it("returns 400 when stripe-signature header is missing", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    const res = await POST(makeWebhookRequest("{}"));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Missing signature");
  });

  it("returns 400 when signature verification fails", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    mockConstructEvent.mockImplementation(() => { throw new Error("Invalid signature"); });
    const res = await POST(makeWebhookRequest("{}", "bad_sig"));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Webhook error");
  });

  it("updates plan on checkout.session.completed", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    mockConstructEvent.mockReturnValue({
      type: "checkout.session.completed",
      data: { object: { metadata: { listingId: "s-123-abcdef1234", plan: "featured" } } },
    });
    mockEq.mockResolvedValue({ error: null });
    const res = await POST(makeWebhookRequest("{}", "valid_sig"));
    expect(res.status).toBe(200);
    expect(mockFrom).toHaveBeenCalledWith("listings");
    expect(mockUpdate).toHaveBeenCalledWith({ plan: "featured" });
    expect(mockEq).toHaveBeenCalledWith("id", "s-123-abcdef1234");
    const json = await res.json();
    expect(json.received).toBe(true);
  });

  it("returns 500 when DB update fails", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    mockConstructEvent.mockReturnValue({
      type: "checkout.session.completed",
      data: { object: { metadata: { listingId: "s-123-abcdef1234", plan: "store" } } },
    });
    mockEq.mockResolvedValue({ error: { message: "DB error" } });
    const res = await POST(makeWebhookRequest("{}", "valid_sig"));
    expect(res.status).toBe(500);
  });

  it("ignores unknown event types without touching DB", async () => {
    process.env.STRIPE_SECRET_KEY = "sk_test_xxx";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
    mockConstructEvent.mockReturnValue({ type: "payment_intent.created", data: { object: {} } });
    const res = await POST(makeWebhookRequest("{}", "valid_sig"));
    expect(res.status).toBe(200);
    expect(mockFrom).not.toHaveBeenCalled();
  });
});
