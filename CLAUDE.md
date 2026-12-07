# PedalMarket — Contexto do Projeto (fase local)

## Visão do produto

PedalMarket é um marketplace de classificados para compra e venda de
bicicletas, com foco exclusivo em bikes (Road/Speed, TT/Triathlon, Gravel,
MTB, Urbana Elétrica e similares). Sem vestuário, componentes ou acessórios.

A plataforma NÃO intermedia a compra/venda. Contato entre comprador e
vendedor é direto (WhatsApp). A monetização vem da publicação do anúncio
(planos pagos de destaque), não de comissão.

## Fase atual: validação local com dados mockados

Por enquanto, NÃO usar Supabase, banco de dados externo ou autenticação real.
Todo dado vem de arquivos locais em /lib/data (TypeScript/JSON), simulando o
que depois será uma tabela do banco. O objetivo agora é validar a interface e
a navegação no localhost.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Dados mockados em /lib/data (sem backend por enquanto)

## Estrutura de pastas

```
/app
  page.tsx                -> landing page
  /anuncios
    page.tsx               -> listagem com filtros
    /[id]/page.tsx          -> detalhe do anúncio
  /categorias/[slug]/page.tsx
/components
/lib
  /data
    listings.ts             -> array mockado de anúncios
    categories.ts           -> array mockado de categorias
/types
  index.ts                  -> tipos: Listing, Category, Profile, Plan
```

## Modelo de dados (tipos de referência)

```ts
type Category = {
  slug: string;
  name: string;
};

type Listing = {
  id: string;
  title: string;
  description: string;
  category: string; // slug da categoria
  brand: string;
  model: string;
  year: number;
  frameSize: string;
  frameMaterial: 'carbono' | 'aluminio' | 'aco' | 'titanio' | 'outro';
  groupset: string;
  wheelset: string;
  priceCents: number;
  condition: 'novo' | 'usado_excelente' | 'usado_bom' | 'usado_regular';
  city: string;
  state: string;
  photos: string[]; // urls de imagem
  whatsapp: string;
  createdAt: string;
};
```

## Convenções de código

- Conteúdo de UI em português (pt-BR), código/nomes de variáveis em inglês.
- Componentes reutilizáveis em /components.
- Mobile-first.

## Identidade visual

- Paleta: Navy #1E3A5F (hero, footer, elementos de marca) + Laranja #F97316
  (CTAs, preços, badges, links ativos) + branco/cinza-frio para conteúdo.
  Fundo light theme.
- Tipografia: títulos em sans-serif bold/condensada; corpo em sans-serif
  neutra.
- Imagens: fotos de bikes em fundo neutro.

## Fora de escopo nesta fase

- Supabase, autenticação, banco de dados, pagamentos.
- Chat interno entre usuários.
- Upload real de imagens (usar placeholders/URLs externas por agora).

## Próximos passos (depois da validação local)

1. Plugar Supabase como camada de dados real (substituir /lib/data)
2. Autenticação e perfil de vendedor
3. Upload de fotos via Supabase Storage
4. Planos pagos (destaque/loja)