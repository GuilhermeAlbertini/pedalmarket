import type { Plan } from '@/types';

export const plans: Plan[] = [
  {
    slug: 'free',
    name: 'Gratuito',
    priceCents: 0,
    durationDays: 30,
    maxPhotos: 3,
    maxListings: 1,
    recommended: false,
    perks: [
      '1 anúncio ativo por vez',
      'Até 3 fotos',
      'Duração de 30 dias',
      'Contato direto via WhatsApp',
    ],
  },
  {
    slug: 'featured',
    name: 'Destaque',
    priceCents: 2990,
    durationDays: 30,
    maxPhotos: 10,
    maxListings: 1,
    recommended: true,
    perks: [
      '1 anúncio ativo por vez',
      'Até 10 fotos',
      'Duração de 30 dias',
      'Selo "Destaque" no card',
      'Posicionamento prioritário na listagem',
      'Contato direto via WhatsApp',
    ],
  },
  {
    slug: 'store',
    name: 'Loja',
    priceCents: 9990,
    durationDays: null,
    maxPhotos: 10,
    maxListings: null,
    recommended: false,
    perks: [
      'Anúncios ilimitados simultâneos',
      'Até 10 fotos por anúncio',
      'Assinatura mensal recorrente',
      'Destaque automático em todos os anúncios',
      'Selo "Loja" exclusivo',
      'Posicionamento máximo na listagem',
      'Contato direto via WhatsApp',
    ],
  },
];
