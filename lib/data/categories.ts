import type { CategoryGroup, Subcategory } from '@/types';

export const categoryGroups: CategoryGroup[] = [
  {
    slug: 'bikes',
    name: 'Bikes',
    icon: '🚲',
    subcategories: [
      { slug: 'estrada', name: 'Estrada / Speed', icon: '🚴' },
      { slug: 'tt', name: 'TT / Triathlon', icon: '⏱️' },
      { slug: 'gravel', name: 'Gravel', icon: '🪨' },
      { slug: 'mtb', name: 'Mountain Bike', icon: '⛰️' },
      { slug: 'mtb-eletrica', name: 'MTB Elétrica', icon: '⚡' },
      { slug: 'urbana', name: 'Urbana', icon: '🏙️' },
      { slug: 'urbana-eletrica', name: 'Urbana Elétrica', icon: '🔋' },
    ],
  },
];

// Flat list of all subcategories for convenience
export const allSubcategories: Subcategory[] = categoryGroups.flatMap(
  (g) => g.subcategories,
);

// Find a group or subcategory by slug
export function findBySlug(slug: string):
  | { type: 'group'; group: CategoryGroup }
  | { type: 'subcategory'; group: CategoryGroup; subcategory: Subcategory }
  | null {
  for (const group of categoryGroups) {
    if (group.slug === slug) return { type: 'group', group };
    const sub = group.subcategories.find((s) => s.slug === slug);
    if (sub) return { type: 'subcategory', group, subcategory: sub };
  }
  return null;
}
