import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getListingById } from "@/lib/store";

const PLAN_NAMES: Record<string, string> = {
  featured: "Anúncio Destaque",
  store: "Loja PedalMarket",
};
const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pedalmarket.com.br";
const FROM = process.env.EMAIL_FROM ?? "alertas@pedalmarket.com.br";

async function sendUpgradeEmail(listingId: string, plan: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.startsWith("re_placeholder")) return;

  const listing = await getListingById(listingId).catch(() => null);
  if (!listing?.contactEmail) return;

  const planName = PLAN_NAMES[plan] ?? plan;
  const listingUrl = `${BASE}/anuncios/${listingId}`;

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:40px auto;padding:0 16px 40px;">
    <div style="background:#1E3A5F;border-radius:12px 12px 0 0;padding:20px 28px;">
      <span style="font-size:18px;font-weight:900;">
        <span style="color:#F97316;">Pedal</span><span style="color:#fff;">Market</span>
      </span>
    </div>
    <div style="background:#fff;border-radius:0 0 12px 12px;padding:28px;border:1px solid #E2E8F0;border-top:none;">
      <h1 style="margin:0 0 8px;font-size:18px;font-weight:900;color:#0F172A;">
        Pagamento confirmado!
      </h1>
      <p style="margin:0 0 20px;font-size:14px;color:#334155;">
        Seu anúncio foi atualizado para o plano <strong>${planName}</strong>.
      </p>
      <div style="background:#F0FDF4;border:1px solid #86EFAC;border-radius:8px;padding:16px;margin-bottom:24px;">
        <p style="margin:0;font-size:14px;color:#166534;">
          ✅ <strong>${listing.title}</strong> agora está no plano <strong>${planName}</strong>.
        </p>
      </div>
      <a href="${listingUrl}" style="display:inline-block;background:#F97316;color:#fff;font-weight:700;font-size:14px;text-decoration:none;padding:12px 24px;border-radius:8px;">
        Ver meu anúncio
      </a>
      <p style="margin:24px 0 0;font-size:12px;color:#94A3B8;">
        Obrigado por usar o PedalMarket.
      </p>
    </div>
  </div>
</body>
</html>`;

  const resend = new Resend(key);
  await resend.emails.send({
    from: FROM,
    to: listing.contactEmail,
    subject: `Plano ${planName} ativado — ${listing.title}`,
    html,
  }).catch((e) => console.error("[stripe/webhook] email error:", e));
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeKey || !webhookSecret) {
    console.warn("[stripe/webhook] Missing Stripe env vars");
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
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

      await sendUpgradeEmail(listingId, plan);
      console.log(`[stripe/webhook] Plan upgraded: ${listingId} → ${plan}`);
    }
  }

  return NextResponse.json({ received: true });
}
