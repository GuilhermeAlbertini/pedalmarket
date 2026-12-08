import { NextRequest, NextResponse } from "next/server";
import { unsubscribeAlert } from "@/lib/search-alerts";

export async function GET(req: NextRequest): Promise<NextResponse> {
  const token = req.nextUrl.searchParams.get("token");

  if (!token || token.length < 10) {
    return NextResponse.redirect(new URL("/anuncios?alerta=invalido", req.url));
  }

  await unsubscribeAlert(token);
  return NextResponse.redirect(new URL("/anuncios?alerta=cancelado", req.url));
}
