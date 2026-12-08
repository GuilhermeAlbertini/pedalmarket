import { NextRequest, NextResponse } from "next/server";
import { getPriceRange } from "@/lib/search-alerts";

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = req.nextUrl;
  const subcategoria = searchParams.get("subcategoria");
  const condicao     = searchParams.get("condicao");
  const marca        = searchParams.get("marca") ?? undefined;

  if (!subcategoria || !condicao) {
    return NextResponse.json({ range: null });
  }

  const range = await getPriceRange(subcategoria, condicao, marca);
  return NextResponse.json({ range });
}
