import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"] as const;
type AllowedMime = (typeof ALLOWED_MIME)[number];

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60 * 60 * 1000;

const uploadAttempts = new Map<string, { count: number; firstAt: number }>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() ?? "unknown";
}

function detectMime(header: Uint8Array): AllowedMime | null {
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return "image/jpeg";
  if (
    header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47 &&
    header[4] === 0x0d && header[5] === 0x0a && header[6] === 0x1a && header[7] === 0x0a
  ) return "image/png";
  if (
    header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46 &&
    header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50
  ) return "image/webp";
  return null;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  // 1. Rate limiting
  const ip = getClientIp(req);
  const now = Date.now();
  const rec = uploadAttempts.get(ip);
  if (rec) {
    if (now - rec.firstAt < RATE_WINDOW_MS && rec.count >= RATE_LIMIT) {
      return NextResponse.json(
        { error: "Limite de uploads atingido. Tente em 1 hora." },
        { status: 429 }
      );
    }
    if (now - rec.firstAt >= RATE_WINDOW_MS) uploadAttempts.delete(ip);
  }
  uploadAttempts.set(ip, {
    count: (uploadAttempts.get(ip)?.count ?? 0) + 1,
    firstAt: uploadAttempts.get(ip)?.firstAt ?? now,
  });

  // 2. Content-Type
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Content-Type inválido" }, { status: 415 });
  }

  // 3. Extrair arquivo
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Requisição inválida" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Campo 'file' ausente ou inválido" }, { status: 400 });
  }

  // 4. Tamanho
  if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Arquivo deve ter entre 1 byte e 5 MB" },
      { status: 400 }
    );
  }

  // 5. MIME declarado
  if (!(ALLOWED_MIME as readonly string[]).includes(file.type)) {
    return NextResponse.json(
      { error: "Tipo de arquivo não permitido. Use JPEG, PNG ou WebP." },
      { status: 400 }
    );
  }

  // 6. Magic bytes
  const arrayBuffer = await file.arrayBuffer();
  const header = new Uint8Array(arrayBuffer.slice(0, 12));
  const detectedMime = detectMime(header);
  if (!detectedMime || detectedMime !== file.type) {
    return NextResponse.json(
      { error: "Conteúdo do arquivo não corresponde ao tipo declarado." },
      { status: 400 }
    );
  }

  // 7. Path único
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `listings/${Date.now()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}.${ext}`;

  // 8. Upload
  let uploadError: { message: string } | null = null;
  try {
    const result = await supabaseAdmin.storage
      .from("listing-photos")
      .upload(path, new Uint8Array(arrayBuffer), {
        contentType: file.type,
        upsert: false,
      });
    uploadError = result.error;
  } catch (err) {
    console.error("[upload] Supabase client error:", err);
    return NextResponse.json(
      { error: "Falha na conexão com o storage. Tente novamente." },
      { status: 500 }
    );
  }

  if (uploadError) {
    console.error("[upload] Supabase Storage error:", uploadError.message);
    return NextResponse.json(
      { error: "Falha no upload. Tente novamente." },
      { status: 500 }
    );
  }

  // 9. URL pública
  let publicUrl: string;
  try {
    const { data } = supabaseAdmin.storage
      .from("listing-photos")
      .getPublicUrl(path);
    publicUrl = data.publicUrl;
  } catch (err) {
    console.error("[upload] getPublicUrl error:", err);
    return NextResponse.json(
      { error: "Upload realizado mas URL indisponível." },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: publicUrl }, { status: 200 });
}
