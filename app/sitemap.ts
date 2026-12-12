import type { MetadataRoute } from "next";
import { categoryGroups, allSubcategories } from "@/lib/data/categories";
import { getAllListings } from "@/lib/store";
import type { Listing } from "@/types";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function latestDateInGroup(listings: Listing[], groupSlug: string): Date {
  const dates = listings
    .filter((l) => l.group === groupSlug)
    .map((l) => new Date(l.createdAt).getTime());
  return dates.length ? new Date(Math.max(...dates)) : new Date();
}

function latestDateInSubcategory(listings: Listing[], subSlug: string): Date {
  const dates = listings
    .filter((l) => l.subcategory === subSlug)
    .map((l) => new Date(l.createdAt).getTime());
  return dates.length ? new Date(Math.max(...dates)) : new Date();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const allListings = await getAllListings();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE,                              lastModified: new Date(), changeFrequency: "daily",   priority: 1.0 },
    { url: `${BASE}/anuncios`,                lastModified: new Date(), changeFrequency: "daily",   priority: 0.9 },
    { url: `${BASE}/lojas`,                   lastModified: new Date(), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/encontre-sua-bike`,       lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/planos`,                  lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/como-funciona`,           lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/faq`,                     lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/termos-de-uso`,           lastModified: new Date(), changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE}/politica-de-privacidade`, lastModified: new Date(), changeFrequency: "yearly",  priority: 0.3 },
    { url: `${BASE}/politica-de-cookies`,     lastModified: new Date(), changeFrequency: "yearly",  priority: 0.2 },
  ];

  const groupRoutes: MetadataRoute.Sitemap = categoryGroups.map((g) => ({
    url: `${BASE}/categorias/${g.slug}`,
    lastModified: latestDateInGroup(allListings, g.slug),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const subcategoryRoutes: MetadataRoute.Sitemap = allSubcategories.map((s) => ({
    url: `${BASE}/categorias/${s.slug}`,
    lastModified: latestDateInSubcategory(allListings, s.slug),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const listingRoutes: MetadataRoute.Sitemap = allListings.map((l) => ({
    url: `${BASE}/anuncios/${l.id}`,
    lastModified: new Date(l.createdAt),
    changeFrequency: "monthly" as const,
    priority: l.plan === "store" ? 0.7 : l.plan === "featured" ? 0.6 : 0.5,
  }));

  return [...staticRoutes, ...groupRoutes, ...subcategoryRoutes, ...listingRoutes];
}
