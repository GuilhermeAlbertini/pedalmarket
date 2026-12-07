import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { categoryGroups, findBySlug, allSubcategories } from "@/lib/data/categories";
import { getAllListings } from "@/lib/store";
import ListingCard from "@/components/ListingCard";

export const revalidate = 30;
export const dynamicParams = true;

type Params = Promise<{ slug: string }>;

const planOrder: Record<string, number> = { store: 2, featured: 1, free: 0 };

export async function generateStaticParams() {
  const groupSlugs = categoryGroups.map((g) => ({ slug: g.slug }));
  const subSlugs = allSubcategories.map((s) => ({ slug: s.slug }));
  return [...groupSlugs, ...subSlugs];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const found = findBySlug(slug);
  if (!found) return {};

  const isGroup = found.type === "group";
  const displayName = isGroup ? found.group.name : found.subcategory.name;
  const title = `${displayName} à venda`;
  const description = isGroup
    ? `Compre e venda ${displayName} no PedalMarket — marketplace especializado em ciclismo. Contato direto com o vendedor pelo WhatsApp, sem intermediários.`
    : `Compre e venda ${displayName} no PedalMarket — marketplace especializado em ciclismo. Contato direto com o vendedor pelo WhatsApp, sem intermediários.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: "PedalMarket",
      locale: "pt_BR",
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: { params: Params }) {
  const { slug } = await params;
  const found = findBySlug(slug);
  if (!found) notFound();

  const isGroup = found.type === "group";
  const group = isGroup ? found.group : found.group;
  const displayName = isGroup ? found.group.name : found.subcategory.name;
  const displayIcon = isGroup ? found.group.icon : found.subcategory.icon;

  // Filter listings by group or subcategory
  const results = (await getAllListings())
    .filter((l) => (isGroup ? l.group === slug : l.subcategory === slug))
    .sort((a, b) => {
      const planDiff = (planOrder[b.plan] ?? 0) - (planOrder[a.plan] ?? 0);
      if (planDiff !== 0) return planDiff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Sibling links: if viewing a group, show other groups; if viewing a subcategory, show siblings in same group
  const siblingLinks = isGroup
    ? categoryGroups.filter((g) => g.slug !== slug).map((g) => ({
        slug: g.slug,
        name: g.name,
        icon: g.icon,
      }))
    : group.subcategories
        .filter((s) => s.slug !== slug)
        .map((s) => ({ slug: s.slug, name: s.name, icon: s.icon }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link href="/anuncios" className="hover:text-[#1E3A5F] transition-colors">
          Anúncios
        </Link>
        <span>/</span>
        {!isGroup && (
          <>
            <Link
              href={`/categorias/${group.slug}`}
              className="hover:text-[#1E3A5F] transition-colors"
            >
              {group.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-[#0F172A]">{displayName}</span>
      </nav>

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">{displayIcon}</span>
          <h1 className="text-xl sm:text-2xl font-black text-[#0F172A]">{displayName}</h1>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          {results.length}{" "}
          {results.length === 1 ? "anúncio encontrado" : "anúncios encontrados"}
        </p>
      </div>

      {/* Subcategory chips — only when viewing a group */}
      {isGroup && found.group.subcategories.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {found.group.subcategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/categorias/${sub.slug}`}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 h-8 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300 transition-colors"
            >
              <span>{sub.icon}</span>
              {sub.name}
            </Link>
          ))}
        </div>
      )}

      {/* Sibling links */}
      {siblingLinks.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {siblingLinks.map((s) => (
            <Link
              key={s.slug}
              href={`/categorias/${s.slug}`}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 h-8 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-[#1E3A5F] hover:border-slate-300 transition-colors"
            >
              <span>{s.icon}</span>
              {s.name}
            </Link>
          ))}
        </div>
      )}

      {/* Grid de anúncios */}
      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <span className="text-6xl">{displayIcon}</span>
          <div>
            <h3 className="text-lg font-bold mb-1 text-[#0F172A]">Nenhum anúncio nesta categoria</h3>
            <p className="text-slate-500 text-sm max-w-xs mx-auto">
              Ainda não temos itens de {displayName} disponíveis. Seja o primeiro a anunciar!
            </p>
          </div>
          <Link
            href="/anunciar"
            className="bg-[#F97316] text-white font-bold text-sm h-11 px-6 flex items-center rounded-xl hover:bg-[#EA6C04] transition-colors"
          >
            Publicar anúncio
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {results.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
