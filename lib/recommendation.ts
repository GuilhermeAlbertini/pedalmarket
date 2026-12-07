import type { Listing } from '@/types';

export type UseCase =
  | 'lazer_fitness'
  | 'treino_serio'
  | 'competicao_road'
  | 'triathlon_tt'
  | 'trilha_mtb'
  | 'aventura_gravel'
  | 'cidade_urbana';

export type BudgetRange = 'ate_3k' | '3k_6k' | '6k_12k' | 'acima_12k';
export type Experience = 'iniciante' | 'ja_pedalo';

export type WizardInput = {
  useCase: UseCase;
  budget: BudgetRange;
  heightCm: number;
  experience: Experience;
};

export type BikeRecommendation = {
  subcategory: string;
  categoryName: string;
  frameMaterial: string;
  frameSizeRange: string;
  groupset: string;
  priceRangeCents: [number, number];
  summary: string;
};

const TSHIRT_CATEGORIES = new Set(['trilha_mtb', 'cidade_urbana']);

function getFrameSizeRange(heightCm: number, useCase: UseCase): string {
  if (TSHIRT_CATEGORIES.has(useCase)) {
    if (heightCm < 160) return 'XS/S';
    if (heightCm < 170) return 'S/M';
    if (heightCm < 180) return 'M/L';
    if (heightCm < 190) return 'L/XL';
    return 'XL/XXL';
  }
  if (heightCm < 160) return '48–50';
  if (heightCm < 168) return '50–52';
  if (heightCm < 175) return '52–54';
  if (heightCm < 183) return '54–56';
  if (heightCm < 190) return '56–58';
  return '58–61';
}

const budgetRanges: Record<BudgetRange, [number, number]> = {
  ate_3k:    [0, 500000],
  '3k_6k':   [200000, 800000],
  '6k_12k':  [500000, 1400000],
  acima_12k: [1000000, Infinity],
};

function getMaterial(budget: BudgetRange, experience: Experience): string {
  if (budget === 'ate_3k') return 'Alumínio entry-level';
  if (budget === '3k_6k') return experience === 'iniciante' ? 'Alumínio / Carbono entrada' : 'Carbono entrada';
  if (budget === '6k_12k') return 'Carbono';
  return 'Carbono alto nível';
}

function getGroupset(budget: BudgetRange, useCase: UseCase): string {
  if (useCase === 'triathlon_tt') {
    if (budget === 'ate_3k')    return 'Shimano Tiagra / 105';
    if (budget === '3k_6k')    return 'Shimano 105 / Ultegra';
    if (budget === '6k_12k')   return 'Shimano Ultegra Di2 / SRAM Force AXS';
    return 'SRAM Red eTap AXS / Shimano Dura-Ace Di2';
  }
  if (useCase === 'trilha_mtb') {
    if (budget === 'ate_3k')   return 'Shimano Deore / Altus 1×10–11v';
    if (budget === '3k_6k')   return 'Shimano Deore / SLX 1×12v';
    if (budget === '6k_12k')  return 'Shimano SLX / XT 1×12v';
    return 'Shimano XTR / SRAM X01 Eagle 1×12v';
  }
  if (useCase === 'aventura_gravel') {
    if (budget === 'ate_3k')   return 'Shimano GRX 400 / Tiagra 2×10v';
    if (budget === '3k_6k')   return 'Shimano GRX 600 / 105 2×11v';
    if (budget === '6k_12k')  return 'Shimano GRX 810 / SRAM Rival AXS';
    return 'Shimano GRX Di2 / SRAM Force AXS';
  }
  if (useCase === 'cidade_urbana') {
    return 'Shimano Tourney 7v / Nexus câmbio interno';
  }
  if (budget === 'ate_3k')    return 'Shimano Claris / Sora (8–9v)';
  if (budget === '3k_6k')    return 'Shimano Tiagra / 105';
  if (budget === '6k_12k')   return 'Shimano 105 / Ultegra ou SRAM Rival / Force';
  return 'Shimano Ultegra / Dura-Ace ou SRAM Force / Red eTap AXS';
}

function getSubcategory(useCase: UseCase): { slug: string; name: string } {
  switch (useCase) {
    case 'triathlon_tt':  return { slug: 'tt',      name: 'TT / Triathlon' };
    case 'trilha_mtb':    return { slug: 'mtb',     name: 'Mountain Bike' };
    case 'aventura_gravel': return { slug: 'gravel', name: 'Gravel' };
    case 'cidade_urbana': return { slug: 'urbana',  name: 'Urbana' };
    default:              return { slug: 'estrada', name: 'Estrada / Speed' };
  }
}

function buildSummary(input: WizardInput): string {
  const useCaseMap: Record<UseCase, string> = {
    lazer_fitness:    'lazer e fitness',
    treino_serio:     'treino sério',
    competicao_road:  'competição road',
    triathlon_tt:     'triathlon / TT',
    trilha_mtb:       'trilhas e MTB',
    aventura_gravel:  'aventuras gravel',
    cidade_urbana:    'uso urbano diário',
  };
  const budgetMap: Record<BudgetRange, string> = {
    ate_3k:    'até R$ 3.000',
    '3k_6k':   'entre R$ 3.000 e R$ 6.000',
    '6k_12k':  'entre R$ 6.000 e R$ 12.000',
    acima_12k: 'acima de R$ 12.000',
  };
  const expLabel = input.experience === 'iniciante' ? 'Iniciante' : 'Ciclista com experiência';
  return `${expLabel} buscando uma bike para ${useCaseMap[input.useCase]}, com orçamento ${budgetMap[input.budget]}.`;
}

export function getRecommendation(input: WizardInput): BikeRecommendation {
  const sub = getSubcategory(input.useCase);
  return {
    subcategory: sub.slug,
    categoryName: sub.name,
    frameMaterial: getMaterial(input.budget, input.experience),
    frameSizeRange: getFrameSizeRange(input.heightCm, input.useCase),
    groupset: getGroupset(input.budget, input.useCase),
    priceRangeCents: budgetRanges[input.budget],
    summary: buildSummary(input),
  };
}

function frameSizeMatches(listingSize: string | undefined, rangeStr: string): boolean {
  if (!listingSize) return false;

  const tshirtSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const isTshirt = tshirtSizes.some((s) => rangeStr.includes(s));
  if (isTshirt) {
    const options = rangeStr.split('/').map((s) => s.trim());
    return options.some((r) => listingSize.toUpperCase().includes(r));
  }

  const rangeMatch = rangeStr.match(/(\d+)[–-](\d+)/);
  if (!rangeMatch) return true;
  const min = parseInt(rangeMatch[1]) - 2;
  const max = parseInt(rangeMatch[2]) + 2;
  const size = parseInt(listingSize);
  if (isNaN(size)) return false;
  return size >= min && size <= max;
}

export function filterListings(
  all: Listing[],
  rec: BikeRecommendation,
): Listing[] {
  const [priceMin, priceMax] = rec.priceRangeCents;
  const bySubcategory = all.filter(
    (l) => l.group === 'bikes' && l.subcategory === rec.subcategory,
  );
  const byAll = bySubcategory.filter(
    (l) =>
      l.priceCents >= priceMin &&
      l.priceCents <= priceMax &&
      frameSizeMatches(l.frameSize, rec.frameSizeRange),
  );
  if (byAll.length > 0) return byAll;
  return bySubcategory.filter(
    (l) => l.priceCents >= priceMin && l.priceCents <= priceMax,
  );
}
