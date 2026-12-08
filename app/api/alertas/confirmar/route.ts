import { NextRequest, NextResponse } from "next/server";
import { confirmAlert } from "@/lib/search-alerts";

export async function GET(req: NextRequest): Promise<NextResponse> {
  const token = req.nextUrl.searchParams.get("token");

  if (!token || token.length < 10) {
    return NextResponse.redirect(new URL("/anuncios?alerta=invalido", req.url));
  }

  const ok = await confirmAlert(token);
  const dest = ok ? "/anuncios?alerta=confirmado" : "/anuncios?alerta=invalido";
  return NextResponse.redirect(new URL(dest, req.url));
}
