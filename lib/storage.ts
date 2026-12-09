// Requires: Supabase Storage bucket "listing-photos" with public access enabled
import { supabaseAdmin } from "@/lib/supabase-admin";
import { randomUUID } from "crypto";

const BUCKET = "listing-photos";
const MAX_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type UploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string; status: number };

export async function uploadPhoto(
  buffer: Buffer,
  mimeType: string
): Promise<UploadResult> {
  if (!ALLOWED_TYPES.has(mimeType)) {
    return { ok: false, error: "Formato não suportado. Use JPEG, PNG ou WebP.", status: 415 };
  }
  if (buffer.byteLength > MAX_SIZE) {
    return { ok: false, error: "Arquivo muito grande. Máximo 8 MB.", status: 413 };
  }

  const ext = EXT[mimeType];
  const path = `listings/${randomUUID()}.${ext}`;

  const { error } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(path, buffer, { contentType: mimeType, upsert: false });

  if (error) {
    console.error("[storage] upload error:", error);
    return { ok: false, error: "Erro ao enviar foto. Tente novamente.", status: 500 };
  }

  const { data } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(path);
  return { ok: true, url: data.publicUrl };
}
