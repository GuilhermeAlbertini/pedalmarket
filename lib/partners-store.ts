import { supabaseAdmin } from "@/lib/supabase-admin";

export type PartnerType = "bike_shop" | "oficina" | "bike_fitter";
export type PartnerPlan = "free" | "basic" | "premium";
export type PartnerStatus = "pending" | "active" | "suspended";

export type PartnerBusiness = {
  id: string;
  type: PartnerType;
  name: string;
  slug: string;
  description: string | null;
  city: string;
  state: string;
  address: string | null;
  whatsapp: string | null;
  website: string | null;
  services: string[];
  brands: string[];
  plan: PartnerPlan;
  effectivePlan: PartnerPlan;
  status: PartnerStatus;
  createdAt: string;
};

export type PartnerInput = {
  type: PartnerType;
  name: string;
  description?: string;
  city: string;
  state: string;
  address?: string;
  whatsapp: string;
  website?: string;
  services: string[];
  brands?: string[];
  ownerEmail: string;
  ownerWhatsapp?: string;
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function generateSlug(name: string, state: string): Promise<string> {
  const base = `${slugify(name)}-${state.toLowerCase()}`;
  const { data } = await supabaseAdmin
    .from("partner_businesses")
    .select("slug")
    .like("slug", `${base}%`);

  if (!data || data.length === 0) return base;

  const existing = new Set(data.map((r) => r.slug as string));
  if (!existing.has(base)) return base;

  for (let i = 2; i <= 99; i++) {
    const candidate = `${base}-${i}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `${base}-${Date.now()}`;
}

function toEffectivePlan(plan: PartnerPlan, expiresAt: string | null): PartnerPlan {
  if (plan === "free") return "free";
  if (expiresAt && new Date(expiresAt) < new Date()) return "free";
  return plan;
}

function mapRow(r: Record<string, unknown>): PartnerBusiness {
  return {
    id: r.id as string,
    type: r.type as PartnerType,
    name: r.name as string,
    slug: r.slug as string,
    description: r.description as string | null,
    city: r.city as string,
    state: r.state as string,
    address: r.address as string | null,
    whatsapp: r.whatsapp as string | null,
    website: r.website as string | null,
    services: (r.services as string[]) ?? [],
    brands: (r.brands as string[]) ?? [],
    plan: r.plan as PartnerPlan,
    effectivePlan: toEffectivePlan(r.plan as PartnerPlan, r.plan_expires_at as string | null),
    status: r.status as PartnerStatus,
    createdAt: r.created_at as string,
  };
}

const PUBLIC_COLS =
  "id, type, name, slug, description, city, state, address, whatsapp, website, services, brands, plan, plan_expires_at, status, created_at";

export async function createPartner(input: PartnerInput): Promise<{ id: string; slug: string }> {
  const slug = await generateSlug(input.name, input.state);
  const { data, error } = await supabaseAdmin
    .from("partner_businesses")
    .insert({
      type: input.type,
      name: input.name,
      slug,
      description: input.description || null,
      city: input.city,
      state: input.state,
      address: input.address || null,
      whatsapp: input.whatsapp.replace(/\D/g, ""),
      website: input.website || null,
      services: input.services,
      brands: input.brands ?? [],
      owner_email: input.ownerEmail.toLowerCase().trim(),
      owner_whatsapp: input.ownerWhatsapp?.replace(/\D/g, "") ?? null,
    })
    .select("id, slug")
    .single();

  if (error) throw new Error(error.message);
  return { id: data.id as string, slug: data.slug as string };
}

export async function getActivePartners(filters: {
  state?: string;
  city?: string;
  type?: string;
}): Promise<PartnerBusiness[]> {
  let q = supabaseAdmin
    .from("partner_businesses")
    .select(PUBLIC_COLS)
    .eq("status", "active")
    .order("plan", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.state) q = q.eq("state", filters.state);
  if (filters.city) q = q.ilike("city", filters.city);
  if (filters.type) q = q.eq("type", filters.type);

  const { data } = await q;
  return (data ?? []).map(mapRow);
}

export async function getPartnerBySlug(slug: string): Promise<PartnerBusiness | null> {
  const { data } = await supabaseAdmin
    .from("partner_businesses")
    .select(PUBLIC_COLS)
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  return data ? mapRow(data as Record<string, unknown>) : null;
}

export async function getPartnersNearListing(
  city: string,
  state: string,
  type?: PartnerType,
  limit = 3
): Promise<PartnerBusiness[]> {
  let q = supabaseAdmin
    .from("partner_businesses")
    .select(PUBLIC_COLS)
    .eq("status", "active")
    .eq("state", state)
    .order("plan", { ascending: false })
    .limit(limit * 3);

  if (type) q = q.eq("type", type);

  const { data } = await q;
  if (!data) return [];

  // Prioritize same city, fill with same state
  const all = data.map(mapRow);
  const sameCity = all.filter((p) => p.city.toLowerCase() === city.toLowerCase());
  const others = all.filter((p) => p.city.toLowerCase() !== city.toLowerCase());
  return [...sameCity, ...others].slice(0, limit);
}

export async function trackPartnerLead(
  partnerId: string,
  sourceType: string,
  opts?: {
    sourceId?: string;
    userCity?: string;
    userState?: string;
    ipPrefix?: string;
  }
): Promise<void> {
  await supabaseAdmin.from("partner_leads").insert({
    partner_id: partnerId,
    source_type: sourceType,
    source_id: opts?.sourceId ?? null,
    user_city: opts?.userCity ?? null,
    user_state: opts?.userState ?? null,
    ip_prefix: opts?.ipPrefix ?? null,
  });
}

export async function readPendingPartners(): Promise<
  (PartnerBusiness & { ownerEmail: string })[]
> {
  const { data } = await supabaseAdmin
    .from("partner_businesses")
    .select(`${PUBLIC_COLS}, owner_email`)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  return (data ?? []).map((r) => ({
    ...mapRow(r as Record<string, unknown>),
    ownerEmail: r.owner_email as string,
  }));
}

export async function updatePartnerStatus(id: string, status: PartnerStatus): Promise<void> {
  await supabaseAdmin
    .from("partner_businesses")
    .update({
      status,
      ...(status === "active" ? { approved_at: new Date().toISOString() } : {}),
    })
    .eq("id", id);
}
