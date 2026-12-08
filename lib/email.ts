import { Resend } from "resend";
import type { Listing } from "@/types";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pedalmarket.com.br";
const FROM  = process.env.EMAIL_FROM ?? "alertas@pedalmarket.com.br";

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.startsWith("re_placeholder")) return null;
  return new Resend(key);
}

function brandedEmail(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:40px auto;padding:0 16px 40px;">
    <!-- Header -->
    <div style="background:#1E3A5F;border-radius:12px 12px 0 0;padding:20px 28px;">
      <span style="font-size:18px;font-weight:900;letter-spacing:-0.5px;">
        <span style="color:#F97316;">Pedal</span><span style="color:#fff;">Market</span>
      </span>
    </div>
    <!-- Body -->
    <div style="background:#fff;border-radius:0 0 12px 12px;padding:28px;border:1px solid #E2E8F0;border-top:none;">
      <h1 style="margin:0 0 16px;font-size:20px;font-weight:900;color:#0F172A;">${title}</h1>
      ${body}
      <hr style="margin:28px 0;border:none;border-top:1px solid #F1F5F9;">
      <p style="margin:0;font-size:11px;color:#94A3B8;line-height:1.5;">
        PedalMarket — marketplace de bikes sem comissão.<br>
        Você recebeu este e-mail porque criou um alerta de busca.
      </p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendConfirmationEmail(
  email: string,
  token: string
): Promise<void> {
  const confirmUrl = `${BASE}/api/alertas/confirmar?token=${token}`;
  const html = brandedEmail(
    "Confirme seu alerta de busca",
    `<p style="color:#475569;font-size:14px;line-height:1.6;margin:0 0 20px;">
      Você criou um alerta para ser avisado quando aparecer uma bike que combina
      com seus critérios. Clique no botão abaixo para confirmar.
    </p>
    <a href="${confirmUrl}"
       style="display:inline-block;background:#F97316;color:#fff;font-weight:700;
              font-size:14px;text-decoration:none;padding:12px 24px;border-radius:8px;">
      Confirmar alerta
    </a>
    <p style="color:#94A3B8;font-size:12px;margin:20px 0 0;">
      Se você não criou este alerta, ignore este e-mail.
      O link expira em 24 horas.
    </p>`
  );

  const resend = getResend();
  if (!resend) {
    console.log("[email:dev] confirmation →", email, confirmUrl);
    return;
  }
  await resend.emails.send({ from: FROM, to: email, subject: "Confirme seu alerta de busca — PedalMarket", html });
}

export async function sendAlertNotification(
  email: string,
  listing: Listing,
  unsubscribeToken: string
): Promise<void> {
  const listingUrl   = `${BASE}/anuncios/${listing.id}`;
  const cancelUrl    = `${BASE}/api/alertas/cancelar?token=${unsubscribeToken}`;
  const price        = (listing.priceCents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const condLabel    = { novo: "Novo", usado_excelente: "Ótimo", usado_bom: "Bom", usado_regular: "Regular" };

  const html = brandedEmail(
    "Encontramos uma bike para você!",
    `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:16px;margin-bottom:20px;">
      <p style="margin:0 0 4px;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:.05em;">
        ${listing.brand}
      </p>
      <p style="margin:0 0 8px;font-size:16px;font-weight:700;color:#0F172A;line-height:1.3;">
        ${listing.title}
      </p>
      <p style="margin:0 0 4px;font-size:22px;font-weight:900;color:#1E3A5F;">${price}</p>
      <p style="margin:0;font-size:13px;color:#64748B;">
        ${listing.city}, ${listing.state} · ${condLabel[listing.condition] ?? listing.condition}
        ${listing.frameSize ? ` · Tam. ${listing.frameSize}` : ""}
      </p>
    </div>
    <a href="${listingUrl}"
       style="display:inline-block;background:#F97316;color:#fff;font-weight:700;
              font-size:14px;text-decoration:none;padding:12px 24px;border-radius:8px;">
      Ver anúncio →
    </a>
    <p style="color:#94A3B8;font-size:11px;margin:20px 0 0;">
      <a href="${cancelUrl}" style="color:#94A3B8;">Cancelar este alerta</a>
    </p>`
  );

  const resend = getResend();
  if (!resend) {
    console.log("[email:dev] alert notification →", email, listingUrl);
    return;
  }
  await resend.emails.send({ from: FROM, to: email, subject: `Nova bike encontrada: ${listing.title}`, html });
}
