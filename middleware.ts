import { NextRequest, NextResponse } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function middleware(req: NextRequest) {
  if (SAFE_METHODS.has(req.method)) return NextResponse.next();

  const origin = req.headers.get("origin");
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001";

  if (!origin) return NextResponse.next();

  const normalizedOrigin = origin.replace(/\/$/, "");
  const normalizedBase = base.replace(/\/$/, "");

  if (normalizedOrigin !== normalizedBase) {
    return NextResponse.json({ error: "CSRF check failed" }, { status: 403 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/((?!auth/).*)" ],
};
