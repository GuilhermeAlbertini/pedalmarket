import { NextRequest, NextResponse } from "next/server";
import { middleware } from "../middleware";

function makeReq(method: string, origin?: string): NextRequest {
  const headers: Record<string, string> = {};
  if (origin !== undefined) headers["origin"] = origin;
  return new NextRequest("http://localhost:3001/api/test", {
    method,
    headers,
  });
}

describe("CSRF middleware", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, NEXT_PUBLIC_SITE_URL: "http://localhost:3001" };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("passes GET requests without origin check", () => {
    const res = middleware(makeReq("GET"));
    expect(res).toBeInstanceOf(NextResponse);
    // NextResponse.next() — not a 403
    expect(res.status).not.toBe(403);
  });

  it("passes HEAD requests without origin check", () => {
    const res = middleware(makeReq("HEAD"));
    expect(res.status).not.toBe(403);
  });

  it("passes OPTIONS requests without origin check", () => {
    const res = middleware(makeReq("OPTIONS"));
    expect(res.status).not.toBe(403);
  });

  it("passes POST with matching origin", () => {
    const res = middleware(makeReq("POST", "http://localhost:3001"));
    expect(res.status).not.toBe(403);
  });

  it("blocks POST with mismatched origin", async () => {
    const res = middleware(makeReq("POST", "https://evil.example.com"));
    expect(res.status).toBe(403);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("CSRF check failed");
  });

  it("passes POST with no origin (dev/server bypass)", () => {
    const res = middleware(makeReq("POST"));
    expect(res.status).not.toBe(403);
  });

  it("strips trailing slash before comparing", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3001/";
    const res = middleware(makeReq("POST", "http://localhost:3001"));
    expect(res.status).not.toBe(403);
  });

  it("blocks DELETE with mismatched origin", async () => {
    const res = middleware(makeReq("DELETE", "https://phishing.site"));
    expect(res.status).toBe(403);
  });
});
