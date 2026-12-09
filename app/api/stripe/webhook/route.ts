import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeKey || !webhookSecret) {
    console.warn("[stripe/webhook] Missing Stripe env vars");
    return NextResponse.json({ received: true });
  }

  const stripe = new Stripe(stripeKey);

  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = Buffer.from(await req.arrayBuffer());
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    console.error("[stripe/webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const { listingId, plan } = session.metadata ?? {};

    if (listingId && plan && (plan === "featured" || plan === "store")) {
      const { error } = await supabaseAdmin
        .from("listings")
        .update({ plan })
        .eq("id", listingId);

      if (error) {
        console.error("[stripe/webhook] Failed to update plan:", error);
        return NextResponse.json({ error: "DB update failed" }, { status: 500 });
      }

      console.log(`[stripe/webhook] Plan upgraded: ${listingId} → ${plan}`);
    }
  }

  return NextResponse.json({ received: true });
}
