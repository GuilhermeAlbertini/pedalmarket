import { NextRequest, NextResponse } from "next/server";
import { verifyAdminCookie } from "@/lib/admin-auth";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function csrfCheck(req: NextRequest): NextResponse | null {
  if (SAFE_METHODS.has(req.method)) return null;

  const origin = req.headers.get("origin");
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001").replace(/\/$/, "");

  if (!origin) return null; // dev bypass (curl, server-side)

  if (origin.replace(/\/$/, "") !== base) {
    return NextResponse.json({ error: "CSRF check failed" }, { status: 403 });
  }

  return null;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // CSRF check for all API routes except NextAuth
  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth/")) {
    const blocked = csrfCheck(request);
    if (blocked) return blocked;
  }

  // Admin auth guard
  if (pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login" || pathname.startsWith("/api/admin/")) {
      return NextResponse.next();
    }

    const token = request.cookies.get("pm_admin_token")?.value;
    const isValid = await verifyAdminCookie(token);

    if (!isValid) {
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/((?!auth/).*)" ],
};
