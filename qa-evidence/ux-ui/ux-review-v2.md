# UX/UI Audit — PedalMarket v2
**Data:** 2026-12-07  
**Escopo:** Paleta, identidade, hierarquia, conversão, formulário, mobile  
**Nível:** Produção (dados mockados, fase de validação)

---

## 1. Veredito sobre a paleta — com benchmarks de mercado reais

### A pergunta direta: "nunca vi um site preto e verde que bombou"

O dono do produto está certo — e está errado ao mesmo tempo. A pergunta certa não é "preto e verde bomba?", é "para qual segmento, com qual verde, com qual qualidade de execução?".

### Benchmarks de marketplaces relevantes

| Plataforma | Esquema de cor | Resultado |
|---|---|---|
| **Mercado Livre** | Amarelo #FFE600 sobre branco | Dominante no Brasil. Trust por saturação de mercado, não por design |
| **OLX** | Roxo #A400FF + branco | Claro, funcional, escaneável. Dark theme = zero |
| **eBay** | Azul + vermelho + amarelo + verde. Fundo branco | 4 cores primárias. Funciona por legacy, não por design |
| **Wallapop** | Verde-menta #01C2A8 + branco | Funciona. Verde como cor de marca, não como grito |
| **Craigslist** | Roxo medieval + fundo branco | Sem design. Funciona por network effect puro |
| **Pinkbike.com** | Laranja #FF6600 + cinza escuro #333 + fundo branco/cinza claro | **A maior referência do mundo em bike classifieds usa fundo CLARO com accent laranja.** Não usa dark theme. |
| **BikeExchange** | Azul navy #002D62 + branco + accent vermelho | Claro. Profissional. Confiança por corporativismo |
| **CycleExchange** | Branco + azul + cinza | Claro e funcional |
| **Chain Reaction Cycles** | Branco + vermelho | Claro. Performance/e-commerce |
| **Back Alley Bikes** | Fundo escuro | Nicho, pequeno, sem tração expressiva |

**Marketplaces de nicho esportivo (skate/surf/snow):**
- **Tactics** (skate/snow): fundo branco
- **Evo** (ski/snow/surf): fundo branco
- **Surfstitch**: fundo branco
- **Route One** (skate UK): fundo escuro — mas é loja, não marketplace

### O problema real com o dark theme em marketplaces

Dark theme vende lifestyle e produto premium — funciona para:
- Lojas de luxo (Rolex, Apple)
- Plataformas de streaming (Spotify, Netflix)
- SaaS/DevTools (Vercel, Linear, Raycast)
- Agências criativas

**Marketplaces de C2C e classificados usam fundo claro universalmente**, por uma razão técnica e psicológica real: a foto do produto precisa ser o protagonista. Em fundo escuro, fotos com fundo branco (como a maioria das fotos de bikes tiradas na garagem ou parede branca) criam um contraste agressivo que quebra a coesão visual e cria cansaço visual rápido ao escanear 24 cards.

### Análise específica do `#a3e635` (verde-limão)

Este verde específico é o verde do **Tailwind `lime-400`**. É uma cor de energia, alta saturação, que:
- Funciona bem como accent isolado (CTAs, badges, números de preço)
- Comunica "energia", "sustentabilidade tech", "startups verdes" — não comunica "confiança financeira" nem "luxo"
- É a cor de marca do Razer (gaming), de algumas marcas de e-bike elétricas, de apps de mobilidade
- **Não é a cor que comunica "é seguro gastar R$ 15.000 aqui"**

O uso atual aplica o verde-limão em: logo, CTAs, preço nos cards, stats da home, números de destaque, borders de hover, badges, paginação ativa. Isso é excesso. Quando tudo é verde, nada é verde.

### Veredito final sobre a paleta

**Manter o dark theme é defensável, mas exige execução muito mais sofisticada do que a atual.** O problema não é "preto e verde nunca bomba" — é que o mercado de referência (Pinkbike, BikeExchange) usa light theme por razões funcionais sólidas, e fazer diferente requer entregar uma experiência visivelmente superior para justificar o risco de alienar usuários acima de 40 anos (que são os que têm bikes de R$ 15k para vender).

A maior ameaça não é o dark theme em si. São três coisas combinadas:
1. O verde-limão saturado em excesso derruba a percepção de sofisticação
2. As fotos mockadas com fundo azul-escuro (`#1a1a2e`) são um placeholder que mascara o problema real — fotos reais de bikes têm fundo branco/garagem e vão parecer estranhas sobre o dark
3. Ausência completa de elementos de confiança (avaliações, volume de vendas reais, perfil do vendedor)

---

## 2. Recomendação de cor — se mudar, como mudar

### Opção A: Manter dark, refinar a paleta (menor esforço, maior consistência)

Problema atual: o `#a3e635` está em tudo. A solução não é trocar o verde — é **reduzir drasticamente seu uso e introduzir neutralidade**.

```
Fundo principal:    #0f0f14  (manter)
Superfície:         #18181f  (ligeiramente mais quente, menos "azul gaming")  
Superfície 2:       #1f1f28  (manter hierarquia mas remover o azul-midnight)
Texto primário:     #f1f5f9  (manter)
Texto secundário:   #94a3b8  (manter)
Brand/accent:       #a3e635  (APENAS para: CTA primário, preço em destaque, badge "Destaque", link ativo)
Brand hover:        #84cc16  (manter)
Novo accent neutro: #e2e8f0  (texto de alto contraste em fundos escuros)
Destaque premium:   #f59e0b  (amber — já usado no plano Loja, pode ser expandido para tier premium)
```

**O que parar de fazer em verde:** border hover de cards gratuitos, stats da home, paginação, breadcrumb hover, qualquer link que não seja CTA primário.

### Opção B: Migrar para light theme (maior esforço, menor risco de conversão)

```
Fundo:              #ffffff
Superfície:         #f8fafc
Superfície hover:   #f1f5f9
Texto primário:     #0f172a
Texto secundário:   #64748b
Brand:              #16a34a  (verde mais sério, menos neon — Tailwind green-600)
CTA:                #16a34a  com hover #15803d
Badge Destaque:     #ca8a04  (amber-600 — mais premium que lime)
```

Referência visual: aproxima o produto de BikeExchange/Wallapop. Elimina o risco das fotos reais, aumenta legibilidade de formulários, amplia o público-alvo para compradores mais velhos e conservadores.

**Recomendação direta:** Execute a Opção A agora (1-2 dias de trabalho). Meça a conversão no formulário de anunciar e no clique em WhatsApp. Se em 60 dias não houver sinal de engajamento, migre para light. Fazer o dark funcionar bem é possível — Linear.app, Raycast, Vercel o fazem — mas exige fotos de produto de qualidade alta, o que é um problema de supply que o marketplace não controla.

---

## 3. Top 10 problemas de UX ordenados por impacto no negócio

### #1 — CRÍTICO: Formulário de anunciar pede URL de foto manual
**Arquivo:** `app/anunciar/page.tsx`, linhas 526–565  
**Impacto:** Mata a conversão de quem anuncia. 100% das pessoas que tentam postar um anúncio têm que: (1) subir a foto para Imgur/Google Fotos, (2) pegar a URL direta, (3) colar no formulário. Esse fluxo tem abandono altíssimo. O instrutor diz "hosts aceitos: Imgur, Google Fotos, Unsplash" — Unsplash é banco de fotos, não faz sentido. O formulário pressupõe que o vendedor já tem as fotos em um CDN público, o que é um edge case.  
**Fix:** Upload direto com preview (mesmo que vá para Supabase Storage depois). No MVP, aceitar base64 + guardar local ou usar um serviço como Cloudinary free tier.

### #2 — CRÍTICO: Zero trust building para transações de alto valor
**Arquivos:** `app/anuncios/[id]/page.tsx`, `components/ListingCard.tsx`  
**Impacto:** Uma bike de R$ 32.000 (Cervélo P5 no listing ID 2) não tem: avaliação do vendedor, número de vendas anteriores, perfil público do vendedor, verificação de identidade, histórico de anúncios. O único elemento de segurança é o "aviso anti-golpe" no detalhe (`app/anuncios/[id]/page.tsx`, linha 198), que na verdade comunica ao comprador que o site sabe que pode haver golpe — sem oferecer nenhuma proteção.  
**Fix urgente para MVP:** Adicionar "Vendedor desde [data]", número de anúncios do vendedor, e um badge mesmo que seja apenas "Número verificado" (via validação do DDD no cadastro).

### #3 — ALTO: Busca sem debounce dispara rota a cada keystroke
**Arquivo:** `components/ListingsFilters.tsx`, linha 170  
**Impacto:** `onChange` chama `update()` imediatamente, que chama `router.push()`. Em mobile com teclado virtual, isso gera múltiplas navegações enquanto o usuário digita "Trek", criando lag, flash de resultados e péssima experiência. Em produção com banco real, geraria N queries por palavra digitada.  
**Fix:** `useTransition` + debounce de 300ms antes do router.push na busca por texto.

### #4 — ALTO: Cards na listagem não mostram tamanho do quadro
**Arquivo:** `components/ListingCard.tsx`  
**Impacto:** Para quem compra bike, o tamanho do quadro é um filtro eliminatório imediato. Uma person de 1,65m não vai comprar um quadro 58. Obrigar o usuário a abrir cada card para descobrir o tamanho aumenta o tempo de tarefa desnecessariamente e reduz a qualidade da experiência de browsing.  
**Fix:** Adicionar tamanho do quadro no card, entre a localização e o preço. Exemplo: "56cm · São Paulo, SP".

### #5 — ALTO: Filtro de tamanho de quadro ausente na listagem
**Arquivo:** `components/ListingsFilters.tsx`  
**Impacto:** Complementar ao problema #4. É o filtro mais importante para bikes depois de categoria e preço, e não existe. O comprador de road bike 54 não tem como filtrar sem abrir anúncio a anúncio.  
**Fix:** Adicionar campo "Tamanho (quadro)" com input de texto ou select com intervalos comuns (XS/47-50, S/51-53, M/54-56, L/57-59, XL/60+).

### #6 — ALTO: Thumbnails da galeria com h-16/w-24 são minúsculas em mobile
**Arquivo:** `components/PhotoGallery.tsx`, linha 30  
**Impacto:** `h-16 w-24` = 64px × 96px. Em mobile 375px com densidade de pixel 2x, o alvo de toque tem 32px de altura real — abaixo do mínimo de 44px recomendado pelo WCAG e Apple HIG. Com múltiplas fotos, as thumbnails ficam cortadas e difíceis de tocar com precisão.  
**Fix:** Mudar para `h-20 w-20 sm:h-16 sm:w-24` e usar `flex-wrap` para overflow, ou carousel horizontal com snap.

### #7 — MÉDIO: Formulário escuro com inputs de fundo `#0a0a0f` sobre superfície `#1a1a2e` tem contraste insuficiente
**Arquivo:** `app/anunciar/page.tsx`, linha 99 (`inputCls`)  
**Impacto:** Diferença de luminância entre `#0a0a0f` (input background) e `#1a1a2e` (card background) é mínima — aproximadamente 3:1. O border `border-white/10` = 10% opacidade branca sobre preto, que gera uma borda quase invisível. Em tela com brilho reduzido (modo avião, ambient display em ambientes escuros), os campos de input são difíceis de distinguir da superfície ao redor.  
**Fix:** Mudar border de inputs para `border-white/15` ou `border-slate-600` no estado normal. Garantir pelo menos WCAG AA (4.5:1) para texto dentro dos inputs.

### #8 — MÉDIO: Nenhum campo de filtro tem label visível no mobile colapsado
**Arquivo:** `components/ListingsFilters.tsx`, linha 176–196  
**Impacto:** No mobile, o painel de filtros é colapsado. O botão "Filtros (N)" mostra quantos filtros estão ativos, mas quando o usuário expande, os labels são `text-xs text-[#94a3b8]` — muito pequenos e de baixo contraste para leitura rápida. Pior: a ordenação e os filtros de preço ficam todos na mesma linha `flex-wrap`, sem separação visual clara entre categorias de filtro.  
**Fix:** Separar os filtros em grupos com título de seção no mobile. Aumentar label para `text-sm`.

### #9 — MÉDIO: "Meus anúncios" no footer sem autenticação
**Arquivo:** `components/Footer.tsx`, linha 7; `app/meus-anuncios/page.tsx`  
**Impacto:** O footer linka para `/meus-anuncios` como se autenticação existisse. Sem auth, isso cria expectativa falsa. O usuário clica, não encontra seus anúncios, e perde confiança no produto.  
**Fix imediato:** Remover o link do footer até auth existir. Se quiser manter, adicionar estado de "Em breve" na página.

### #10 — MÉDIO: Social proof da home são números fictícios não atualizados dinamicamente
**Arquivo:** `app/page.tsx`, linhas 56–65  
**Impacto:** "500+ bikes anunciadas" e "27 estados" são valores hardcoded. Mesmo em fase de mockado, isso é perigoso: quando o produto for para produção com dados reais e tiver 12 anúncios, o contraste com "500+" destrói credibilidade imediatamente. Pior: se o usuário for desenvolvedor ou cético, hardcoded metrics em produção são sinal de produto sem tração.  
**Fix:** Calcular dinamicamente a partir de `getAllListings()` e passar como props. Mesmo com dados mockados, pelo menos o número vai refletir o que está no banco. Em produção, isso é crítico.

---

## 4. O que está bem feito — seja justo

**Aviso anti-golpe no detalhe do anúncio** (`app/anuncios/[id]/page.tsx`, linha 198): O banner amber com dica de segurança é funcional, bem posicionado (entre a descrição e o CTA de WhatsApp) e tem tom adequado — não é alarmista, é prático. Poucos marketplaces brasileiros têm isso.

**Validação do formulário com Zod + inline errors** (`app/anunciar/page.tsx`): A implementação de validação client-side com Zod, `safeParse`, campos `touched` e `submitAttempted` é sólida. O padrão de mostrar erro só após blur ou tentativa de submit é o comportamento correto — não pune o usuário durante o preenchimento.

**Campos condicionais no formulário** (`app/anunciar/page.tsx`, linhas 395–451): Os campos de tamanho, material, grupo e rodas aparecem apenas quando `grupoCategoria === "bikes"`. Isso é o comportamento certo e evita sobrecarregar quem vende acessórios com campos irrelevantes.

**Header com mega menu + mobile accordion** (`components/Header.tsx`): A implementação do hover com delay de 120ms no mega menu (linha 33) é o detalhe certo — evita fechamento acidental ao mover o mouse. O accordion mobile funciona corretamente e tem aria-expanded.

**Hierarquia de preço nos cards** (`components/ListingCard.tsx`, linha 79): `text-[#a3e635] font-bold text-lg` para o preço é a decisão correta. O preço é a informação mais importante nos classificados e está destacada.

**SEO/OG metadata por anúncio** (`app/anuncios/[id]/page.tsx`, linhas 51–80): Cada anúncio tem OG/Twitter card com título, descrição e imagem do produto. Isso é essencial para o compartilhamento de links e muitos marketplaces ignoram.

**Scroll do menu mobile com `max-h-[calc(100svh-3.5rem)] overflow-y-auto`** (`components/Header.tsx`, linha 159): Uso de `svh` (small viewport height) para calcular a altura disponível é o detalhe certo para mobile Safari onde a barra de endereço influencia a altura.

**Paginação com ellipsis** (`app/anuncios/page.tsx`, linhas 156–182): A lógica de reduzir páginas com "…" para evitar overflow é correta e rara em implementações de MVP.

---

## 5. Proposta de evolução visual — próximo sprint para maximizar conversão

### Prioridade 1 — Converter mais vendedores (formulário)

**Upload de foto real.** O formulário perde anunciantes antes do primeiro anúncio. Isso é a maior alavanca de supply do marketplace. Implementar um componente de drag-and-drop com preview, mesmo que temporariamente salve em IndexedDB ou use Cloudinary unsigned upload. Sem isso, o formulário é inviável para o usuário médio.

```tsx
// Substituir a seção de fotos por:
<PhotoUpload
  maxPhotos={selectedPlan === 'free' ? 3 : 10}
  onUpload={(urls) => setFields(f => ({ ...f, foto1: urls[0], foto2: urls[1] ?? '', foto3: urls[2] ?? '' }))}
/>
```

### Prioridade 2 — Converter mais compradores (card + detalhe)

**Adicionar tamanho do quadro no card.** Uma linha de código extra no `ListingCard.tsx`:

```tsx
// Após listing.city, listing.state:
{listing.frameSize && (
  <p className="text-xs text-[#94a3b8]">Quadro {listing.frameSize}</p>
)}
```

**Adicionar filtro de tamanho na listagem.** O maior filtro faltante para bikes.

**Substituir a seção de specs horizontais por uma tabela 2 colunas responsiva.** No mobile, as specs com `justify-between` em `flex` criam texto muito pequeno quando o label é longo ("Tamanho do quadro"). Usar grid fixo com `min-w-[120px]` para a coluna de label.

### Prioridade 3 — Reduzir a saturação do verde-limão

Não trocar a cor — restringir onde ela é usada. Manter verde-limão **somente em**:
- Botão primário CTA
- Preço nos cards e no detalhe
- Badge "Destaque" 
- Link/página ativa na paginação
- Border de foco (focus-visible ring)

**Remover verde-limão de:**
- Stats da home (usar `text-[#f1f5f9]` para os números, reservar verde para badges de categoria)
- Hover de cards gratuitos (usar `border-white/20` em vez de `border-[#a3e635]/40`)
- Hover de links de texto no nav e footer (usar `text-[#f1f5f9]` em vez de `text-[#a3e635]`)

### Prioridade 4 — Trust building (1 sprint completo)

Sem autenticação ainda, o que é viável:
- **Contador dinâmico** na home baseado em `getAllListings().length` real
- **Data de publicação mais proeminente** no card (ex: "há 3 dias" ao lado da cidade)
- **Número de fotos** indicado no card (ex: "3 fotos" como ícone discreto)
- **Remover "Meus anúncios"** do footer até ter autenticação

### Prioridade 5 — Debounce na busca

```tsx
// ListingsFilters.tsx — substituir onChange imediato por:
const [searchValue, setSearchValue] = useState(searchParams.get("busca") ?? "");

useEffect(() => {
  const timer = setTimeout(() => update("busca", searchValue), 350);
  return () => clearTimeout(timer);
}, [searchValue]);
```

---

## Sumário executivo

O design atual é tecnicamente competente e visualmente coerente no que se propõe. O dark theme com verde-limão **não é o problema de fundo** — é um risco calculado que pode funcionar se executado com maior disciplina de uso da cor e com fotos de produto de qualidade alta.

Os três problemas que realmente ameaçam a viabilidade do produto:

1. **Formulário de anunciar com upload por URL** — barrier to entry para o supply. Sem supply, não há demand. Este é o único problema crítico de produto a resolver antes de qualquer outra coisa.

2. **Zero sinais de confiança** — para uma bike de R$ 15k, o design atual pede um salto de fé que a maioria dos compradores brasileiros não vai dar. O aviso anti-golpe ajuda, mas não substitui perfis verificados.

3. **Filtro de tamanho ausente** — para o comprador de bikes, é o filtro mais importante depois de categoria. A ausência dele aumenta o esforço de busca e reduz a satisfação com a plataforma.

O resto é refinamento. Se os três problemas acima forem resolvidos, o produto tem fundação suficiente para validação real.
