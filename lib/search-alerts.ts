import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Listing } from "@/types";

export type AlertRow = {
  id: string;
  email: string;
  subcategoria: string | null;
  marca: string | null;
  estado: string | null;
  preco_max: number | null;
  tamanho: string | null;
  condicao: string | null;
  confirmed: boolean;
  confirmation_token: string;
  unsubscribe_token: string;
  created_at: string;
};

export type CreateAlertPayload = {
  email: string;
  subcategoria?: string;
  marca?: string;
  estado?: string;
  preco_max?: number;
  tamanho?: string;
  condicao?: string;
};

export async function createAlert(
  payload: CreateAlertPayload
): Promise<{ confirmation_token: string }> {
  const { data, error } = await supabaseAdmin
    .from("search_alerts")
    .insert({
      email:        payload.email.toLowerCase().trim(),
      subcategoria: payload.subcategoria || null,
      marca:        payload.marca || null,
      estado:       payload.estado || null,
      preco_max:    payload.preco_max ?? null,
      tamanho:      payload.tamanho || null,
      condicao:     payload.condicao || null,
    })
    .select("confirmation_token")
    .single();

  if (error) throw new Error(error.message);
  return { confirmation_token: data.confirmation_token };
}

export async function confirmAlert(token: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("search_alerts")
    .update({ confirmed: true })
    .eq("confirmation_token", token)
    .eq("confirmed", false)
    .select("id");
  return !error && (data?.length ?? 0) > 0;
}

export async function unsubscribeAlert(token: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("search_alerts")
    .delete()
    .eq("unsubscribe_token", token)
    .select("id");
  return !error && (data?.length ?? 0) > 0;
}

export async function getMatchingAlerts(
  listing: Listing
): Promise<Pick<AlertRow, "email" | "unsubscribe_token">[]> {
  const { data } = await supabaseAdmin
    .from("search_alerts")
    .select("email, unsubscribe_token, subcategoria, marca, estado, preco_max, tamanho, condicao")
    .eq("confirmed", true);

  if (!data) return [];

  return data.filter((a) => {
    if (a.subcategoria && a.subcategoria !== listing.subcategory) return false;
    if (a.marca && a.marca.toLowerCase() !== listing.brand.toLowerCase()) return false;
    if (a.estado && a.estado !== listing.state) return false;
    if (a.preco_max && listing.priceCents > a.preco_max) return false;
    if (a.tamanho && a.tamanho !== listing.frameSize) return false;
    if (a.condicao && a.condicao !== listing.condition) return false;
    return true;
  });
}

export async function lookupSerial(raw: string): Promise<
  Array<{
    id: string;
    title: string;
    brand: string;
    model: string;
    year: number;
    city: string;
    state: string;
    condition: string;
    price_cents: number;
    created_at: string;
    status: string;
  }>
> {
  const normalized = raw.toUpperCase().replace(/[\s\-]/g, "");
  const { data } = await supabaseAdmin
    .from("listings")
    .select("id, title, brand, model, year, city, state, condition, price_cents, created_at, status, serial_number")
    .filter("serial_number", "not.is", null)
    .order("created_at", { ascending: false });

  if (!data) return [];

  return data.filter((row) => {
    const s = (row.serial_number as string | null) ?? "";
    return s.toUpperCase().replace(/[\s\-]/g, "") === normalized;
  });
}

export async function getPriceRange(
  subcategoria: string,
  condicao: string,
  marca?: string
): Promise<{ min: number; max: number; avg: number; count: number } | null> {
  let query = supabaseAdmin
    .from("listings")
    .select("price_cents")
    .eq("status", "published")
    .eq("subcategory", subcategoria)
    .eq("condition", condicao);

  if (marca && marca !== "outra") {
    query = query.ilike("brand", marca);
  }

  const { data } = await query;
  if (!data || data.length < 2) return null;

  const prices = data.map((r) => r.price_cents as number);
  return {
    min:   Math.min(...prices),
    max:   Math.max(...prices),
    avg:   Math.round(prices.reduce((a, b) => a + b, 0) / prices.length),
    count: prices.length,
  };
}
