import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getListingById, LISTING_ID_REGEX } from "@/lib/store";
import { Resend } from "resend";

const schema = z.object({
  senderName:    z.string().min(1).max(100),
  senderEmail:   z.string().email().max(254),
  message:       z.string().min(10).max(1000),
});

const FROM  = process.env.EMAIL_FROM ?? "alertas@pedalmarket.com.br";
const BASE  = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pedalmarket.com.br";

// 5 e-mails por IP por hora
const rateMap = new Map<string, { count: number; firstAt: number }>();

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? req.headers.get("x-real-ip")?.trim()
    ?? "unknown";
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const ip  = getIp(req);
  const now = Date.now();
  const rec = rateMap.get(ip);

  if (rec && now - rec.firstAt < 3_600_000 && rec.count >= 5) {
    return NextResponse.json({ error: "Muitas tentativas. Aguarde 1 hora." }, { status: 429 });
  }
  rateMap.set(ip, {
    count:   (rec && now - rec.firstAt < 3_600_000 ? rec.count : 0) + 1,
    firstAt: rec && now - rec.firstAt < 3_600_000 ? rec.firstAt : now,
  });

  const { id } = await params;
  if (!LISTING_ID_REGEX.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: unknown;
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos" }, { status: 422 });
  }

  const listing = await getListingById(id);
  if (!listing || !listing.contactEmail) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { senderName, senderEmail, message } = parsed.data;
  const listingUrl = `${BASE}/anuncios/${listing.id}`;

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
        Novo contato pelo seu anúncio
      </h1>
      <p style="margin:0 0 20px;font-size:13px;color:#64748B;">
        Anúncio: <a href="${listingUrl}" style="color:#F97316;">${listing.title}</a>
      </p>
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:16px;margin-bottom:20px;">
        <p style="margin:0 0 4px;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:.05em;">De</p>
        <p style="margin:0 0 2px;font-size:14px;font-weight:700;color:#0F172A;">${senderName}</p>
        <p style="margin:0;font-size:13px;color:#64748B;">${senderEmail}</p>
      </div>
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:16px;margin-bottom:24px;">
        <p style="margin:0 0 8px;font-size:12px;color:#94A3B8;text-transform:uppercase;letter-spacing:.05em;">Mensagem</p>
        <p style="margin:0;font-size:14px;color:#334155;line-height:1.6;white-space:pre-wrap;">${message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
      </div>
      <p style="margin:0;font-size:12px;color:#94A3B8;line-height:1.5;">
        Responda diretamente para <strong>${senderEmail}</strong> ou pelo WhatsApp do seu anúncio.<br>
        O e-mail do comprador não é verificado pelo PedalMarket.
      </p>
    </div>
  </div>
</body>
</html>`;

  const key = process.env.RESEND_API_KEY;
  if (!key || key.startsWith("re_placeholder")) {
    console.log("[email:dev] contact-email relay →", listing.contactEmail, { senderName, senderEmail, message });
    return NextResponse.json({ ok: true });
  }

  try {
    const resend = new Resend(key);
    await resend.emails.send({
      from: FROM,
      to: listing.contactEmail,
      replyTo: senderEmail,
      subject: `Contato pelo PedalMarket: ${listing.title}`,
      html,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact-email]", err);
    return NextResponse.json({ error: "Erro ao enviar. Tente novamente." }, { status: 500 });
  }
}
