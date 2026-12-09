import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { z } from "zod";
import { getListingById, LISTING_ID_REGEX } from "@/lib/store";

const schema = z.object({
  listingId: z.string().regex(LISTING_ID_REGEX, "ID inválido"),
  plan: z.enum(["featured", "store"]),
});

const PRICES: Record<"featured" | "store", number> = {
  featured: 2990,
  store: 8990,
};

const PLAN_NAMES: Record<"featured" | "store", string> = {
  featured: "Anúncio Destaque",
  store: "Loja PedalMarket",
};

export async function POST(req: NextRequest): Promise<NextResponse> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return NextResponse.json({ error: "Pagamentos não configurados" }, { status: 503 });
  }

  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos" }, { status: 422 });
  }

  const { listingId, plan } = parsed.data;

  const listing = await getListingById(listingId);
  if (!listing) {
    return NextResponse.json({ error: "Anúncio não encontrado" }, { status: 404 });
  }

  if (listing.plan === plan) {
    return NextResponse.json({ error: "Plano já ativo" }, { status: 409 });
  }

  const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001";
  const stripe = new Stripe(stripeKey);

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: `${PLAN_NAMES[plan]} — ${listing.title}`,
              description: `Upgrade do anúncio #${listingId} para o plano ${PLAN_NAMES[plan]}`,
            },
            unit_amount: PRICES[plan],
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${BASE}/anuncios/${listingId}?upgrade=success`,
      cancel_url: `${BASE}/anuncios/${listingId}`,
      metadata: { listingId, plan },
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout]", err);
    return NextResponse.json({ error: "Erro ao criar sessão de pagamento" }, { status: 500 });
  }
}
