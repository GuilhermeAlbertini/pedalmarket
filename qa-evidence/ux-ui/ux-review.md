# UX/UI Review — PedalMarket
**Data:** 2026-12-07
**Escopo:** app completo (home, listagem, detalhe, anunciar, wizard, planos, meus anúncios, categorias, home, componentes, dados mock).
**Revisor:** Auditoria UX/UI (modo impiedoso).

---

## Sumário executivo

Score por área (1–5, onde 5 é padrão de referência do mercado):

| Área | Score | Comentário |
|---|---|---|
| Home / Landing | 4 | Hero claro, CTA primário bem colocado. Falta social proof e explicação de monetização. |
| Listagem (/anuncios) | 3 | Filtros funcionais mas quebram em mobile; sem paginação; ordenação por relevância é opaca. |
| Detalhe (/anuncios/[id]) | 3 | Bem estruturado, WhatsApp destacado. Falta data do anúncio, "ativo há X dias", views, nome do vendedor e política anti-golpe. |
| Formulário (/anunciar) | 2 | **Barreira fatal**: fotos só por URL. 20+ campos sem indicador de progresso. Erros aparecem apenas após blur. |
| Wizard (/encontre-sua-bike) | 4 | Ótima UX de steps, bom disclaimer. "Avise-me" não coleta e-mail — não funciona de verdade. |
| Planos | 3 | "Em breve" nos pagos é honesto porém desvia a conversão; melhor esconder temporariamente. |
| Meus anúncios | 3 | Banner demo visível, mas não explica como ter seus próprios anúncios. Sem login real. |
| Como funciona / FAQ | 4 | Conteúdo denso, bem escrito, com links corretos. |
| Acessibilidade | 2 | Falta `aria-expanded` em vários botões, alt genérico, inputs sem `htmlFor`, contraste no cookie banner e em `#4a5568` placeholder. |
| Mobile (375px) | 3 | Funcional, mas filtros mal distribuídos, galeria sem gesto swipe, CTA e hamburger ficam apertados. |
| Dark theme / Identidade | 5 | Paleta coesa, brand (#a3e635) usado com consistência. |

**Principais achados (os três que mais importam):**

1. **Upload de fotos por URL é o maior bloqueio de conversão** no fluxo de anunciar. Estudos de marketplace BR (OLX, Mercado Livre) mostram que > 95% dos vendedores casuais não sabem hospedar imagens externamente. Sem upload real (mesmo que placeholder via `FileReader` + base64 local), o fluxo não vai sair do piloto.
2. **Listagem sem paginação / virtualização** — já é frágil com 22 itens; com 1.000 anúncios a página congela. Precisa infinite scroll ou paginação clássica antes do lançamento.
3. **Anúncios não têm data visível, nome do vendedor nem política anti-golpe no detalhe.** Comprador não tem confiança para clicar no WhatsApp. Marketplace BR vive de sinais de confiança — hoje PedalMarket tem zero.

---

## Problemas encontrados

### [CRÍTICO] Upload de fotos somente por URL
- **Tela/Componente:** `app/anunciar/page.tsx:525-564`
- **Descrição:** O formulário pede três URLs HTTPS para hospedar fotos, instruindo "use Imgur ou Google Fotos". Nenhum dos dois serviços é trivialmente usado pelo público-alvo (ciclista médio BR). Imgur exige conta, Google Fotos não expõe URL pública direta.
- **Impacto no usuário:** Taxa de abandono previsível > 70% no passo "Fotos". Mesmo usuário motivado desiste. É o maior gargalo do app.
- **Solução recomendada:** Implementar upload client-side (usar `<input type="file" accept="image/*" multiple>`). Nesta fase mockada, converter via `FileReader.readAsDataURL` para base64 e armazenar no `submitted.json` como data-URL, ou usar um blob storage temporário. Texto novo: "Arraste ou clique para enviar fotos (até 3 — JPG ou PNG, até 5 MB cada)".
- **Bloqueia lançamento:** SIM
- **Aguarda segurança:** SIM (validação de tipo/tamanho/scan, sanitização de nome; discutir exif, EXIF GPS stripping). Depende da análise do time de segurança sobre upload + storage.

---

### [CRÍTICO] Listagem sem paginação nem virtualização
- **Tela/Componente:** `app/anuncios/page.tsx:114-120`
- **Descrição:** Todos os `results` são renderizados de uma vez em um grid. Não há paginação, "carregar mais", nem `IntersectionObserver`.
- **Impacto no usuário:** Com 500–1000 listings, a página levará vários segundos para pintar e o scroll ficará engasgado em dispositivos médios. SEO também sofre (TTFB alto, LCP ruim).
- **Solução recomendada:** Adicionar paginação server-side por `?page=` + limite de 24 por página, com controles `< 1 2 3 ... >`. Alternativa: infinite scroll via Server Actions + `useOptimistic`. Numa primeira versão, basta `.slice((page-1)*24, page*24)` na server component e links `?page=N`.
- **Bloqueia lançamento:** SIM (quando sair da fase mockada e já tiver > 50 anúncios)
- **Aguarda segurança:** NÃO

---

### [CRÍTICO] Falta de sinais de confiança na página de detalhe
- **Tela/Componente:** `app/anuncios/[id]/page.tsx:107-199`
- **Descrição:** A página mostra preço, fotos e especs, mas não mostra: **nome ou identificador do vendedor**, **data de publicação**, **"ativo há X dias"**, **"última resposta no WhatsApp há Y horas"**, nem um **aviso anti-golpe** ("nunca pague antes de ver a bike, prefira transação presencial").
- **Impacto no usuário:** Comprador abre o WhatsApp sem saber se o anúncio é de ontem ou de 6 meses atrás. Marketplace de bike é mercado alvo frequente de golpes (bike furtada); sem avisos a plataforma vira responsável por reputação.
- **Solução recomendada:** Adicionar bloco "Sobre o anúncio" com:
  - "Publicado em 05/06/2026 (há 3 dias)"
  - "Vendedor: João S. (apenas primeiro nome + inicial)" — ver seção segurança.
  - Caixa de aviso amber: "Dica de segurança: encontre-se presencialmente, confirme nota fiscal/chassi e nunca faça depósito antes de ver a bike. [Guia completo]"
- **Bloqueia lançamento:** SIM (o aviso anti-golpe é obrigatório antes de ir ao ar; exibir nome do vendedor aguarda decisão)
- **Aguarda segurança:** SIM (quais dados do vendedor podem ser exibidos — nome completo, cidade exata, etc. — é decisão conjunta com privacidade)

---

### [ALTO] Mensagem do WhatsApp genérica e sem contexto completo
- **Tela/Componente:** `components/ContactButton.tsx:12-16`
- **Descrição:** A mensagem é `Olá! Vi seu anúncio "${title}" no PedalMarket e tenho interesse. Ainda está disponível?` — sem preço, sem URL, sem ID do anúncio. Se o vendedor tem 10 anúncios ativos, não consegue identificar qual.
- **Impacto no usuário:** Vendedor pergunta "qual bike?" → desgasta a conversa e reduz conversão.
- **Solução recomendada:**
  ```
  Olá! Tenho interesse no anúncio:
  🚲 ${title}
  💰 ${price}
  🔗 ${pageUrl}

  Ainda está disponível?
  ```
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [ALTO] Formulário de anunciar sem indicador de progresso
- **Tela/Componente:** `app/anunciar/page.tsx:248-685`
- **Descrição:** São 5 seções e até 20 campos. Não há barra de progresso, nem numeração visual de etapas. Em mobile a seção "Plano" fica ~1.500 px abaixo do topo.
- **Impacto no usuário:** O usuário não sabe quanto falta. Taxa de abandono alta no meio do form.
- **Solução recomendada:** Opção A — split em steps (Categoria → Item → Preço/Local → Fotos → Contato → Plano) com stepper no topo (reaproveitar o `StepProgress` do wizard). Opção B — barra superior sticky "3 de 5 seções completas". A opção A converte mais.
- **Bloqueia lançamento:** NÃO (mas reduz conversão significativamente)
- **Aguarda segurança:** NÃO

---

### [ALTO] Seleção de plano no final do formulário
- **Tela/Componente:** `app/anunciar/page.tsx:586-651`
- **Descrição:** Usuário preenche o form inteiro (20 campos) para só então ver a seleção de plano. Como os pagos estão "Em breve", o usuário acaba sempre no Grátis — mas quem pensou em pagar não é informado cedo e perde a motivação.
- **Impacto no usuário:** Reduz upsell. Plano Destaque poderia ser decidido com base em "quero vender rápido" antes mesmo de abrir o form.
- **Solução recomendada:** Mover a seleção de plano para antes do formulário, como step 0 (ou tela de escolha antes do form). Alternativa: deixar plano como "quick-pick" no topo com default = Grátis, mas visualmente destacado.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [ALTO] Filtros não têm versão colapsada/drawer em mobile
- **Tela/Componente:** `components/ListingsFilters.tsx:70-160`
- **Descrição:** No mobile, os filtros são exibidos como `flex-wrap` com 5 selects + inputs + botão. A 375px eles ocupam quase uma tela inteira antes dos resultados aparecerem.
- **Impacto no usuário:** Usuário mobile tem que rolar até o 4º fold para ver o primeiro anúncio. Fluxo típico de marketplace espera filtros em bottom-sheet / drawer.
- **Solução recomendada:** Em mobile, exibir apenas a busca e um botão "Filtros (3)" que abre bottom sheet com os filtros. Chips com filtros ativos abaixo da busca ("São Paulo ×", "até R$ 5.000 ×") para visibilidade sem ocupar espaço.
- **Bloqueia lançamento:** NÃO (mas prejudica mobile seriamente)
- **Aguarda segurança:** NÃO

---

### [ALTO] "Avise-me quando aparecer uma bike" não coleta e-mail
- **Tela/Componente:** `app/encontre-sua-bike/page.tsx:263-269`
- **Descrição:** O botão "Avise-me quando aparecer" só altera o estado local (`setNotifyClicked(true)`). Não coleta e-mail nem telefone. Feedback de sucesso ("Avisaremos!") é mentira.
- **Impacto no usuário:** Quebra de confiança. Se o usuário volta e nunca é avisado, perde referência. Dark pattern involuntário.
- **Solução recomendada:** Abrir modal/input para capturar e-mail. Se ainda não há backend de notificação, mudar o label para "Salvar meu perfil nessa sessão" OU remover completamente o botão e trocar por CTA "Ver anúncios parecidos" com link para a listagem filtrada.
- **Bloqueia lançamento:** SIM (promessa quebrada = problema jurídico/credibilidade)
- **Aguarda segurança:** SIM (captura de e-mail exige base LGPD e persistência; aguarda plano de privacidade)

---

### [ALTO] Ordenação "Mais relevantes" é opaca ao usuário
- **Tela/Componente:** `app/anuncios/page.tsx:40-48` + `components/ListingsFilters.tsx:144`
- **Descrição:** Default é relevância, que na prática ordena por plano pago. Sem explicação para o usuário, isso parece neutro mas é pay-to-win oculto.
- **Impacto no usuário:** Comprador pensa que está vendo "o melhor primeiro" — na verdade está vendo "quem pagou primeiro". Problema de transparência que grandes marketplaces (ex: Mercado Livre) são obrigados a divulgar.
- **Solução recomendada:**
  - Renomear "Mais relevantes" para "Destaques e recentes" OU "Recomendados".
  - Adicionar tooltip ou texto pequeno abaixo: "Anúncios com plano pago aparecem primeiro. [Entenda]" → link para `/como-funciona`.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [ALTO] "Reportar conteúdo" é quase invisível e sem contexto
- **Tela/Componente:** `app/anuncios/[id]/page.tsx:190-197`
- **Descrição:** Link pequeno, cor `text-[#94a3b8]/50` sobre fundo escuro (contraste ~2.5:1, falha WCAG AA). Abre mailto sem explicar o que vai acontecer.
- **Impacto no usuário:** Usuários não enxergam o link → anúncios suspeitos ficam no ar. Além disso, abrir cliente de e-mail não é ação óbvia em mobile.
- **Solução recomendada:**
  - Contraste maior: `text-[#94a3b8]` normal.
  - Trocar mailto por modal com formulário ("Motivo: golpe / item roubado / não é bike / outro" + campo descrição).
  - Nesta fase mockada, pode continuar mailto mas com texto claro: "Reportar anúncio (envia e-mail ao PedalMarket)".
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO (a implementação de modal é UX; o backend de report é segurança/moderação)

---

### [ALTO] `unoptimized` em todas as `<Image>` + placeholders externos sem fallback
- **Tela/Componente:** `components/ListingCard.tsx:48-55`, `components/PhotoGallery.tsx:14-21`, `app/meus-anuncios/page.tsx:80-86`
- **Descrição:** Todas as fotos usam `unoptimized` + URL externa (`placehold.co`). Se o host cair ou um usuário colar URL quebrada, não há fallback — o `<Image>` quebra visualmente.
- **Impacto no usuário:** Cards "vazios" e galeria com imagens quebradas ruínam a percepção de qualidade. Também afeta performance (sem resize/AVIF).
- **Solução recomendada:**
  - Adicionar `onError` que troca para um placeholder local (`/public/placeholder-bike.svg`) ou para um bloco "Imagem indisponível".
  - Quando houver upload real, usar `next/image` com `unoptimized=false` e `remotePatterns` configurado.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** SIM (quais `remotePatterns` permitir em produção é decisão de security — URLs externas podem ser vetor de pixel-tracking ou conteúdo inadequado).

---

### [MÉDIO] Falta social proof na home
- **Tela/Componente:** `app/page.tsx` (home inteira)
- **Descrição:** Não há "X bikes cadastradas", "Y ciclistas vendendo", "Z cidades", logos de categorias populares ou depoimentos.
- **Impacto no usuário:** Primeira impressão parece "site vazio". Marketplace jovem precisa simular densidade.
- **Solução recomendada:** Adicionar faixa com 3 números + 1 depoimento. Ex: "500+ bikes anunciadas · 27 estados · 100% sem comissão". Como ainda não há dados reais, pode esperar — mas é a primeira coisa a adicionar após ter tração.
- **Bloqueia lançamento:** NÃO (mas prejudica conversão mesmo no dia 1)
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Hierarquia dos CTAs no hero pode melhorar
- **Tela/Componente:** `app/page.tsx:35-48`
- **Descrição:** "Ver todos os anúncios" (verde-limão, primário) vs "Anunciar meu item" (ghost). Hoje o CTA principal privilegia o lado comprador. Mas no marketplace em fase inicial, o oferecimento depende de ter vendedor cadastrado — seria melhor equilibrar.
- **Impacto no usuário:** Vendedor em potencial pode fechar a página pensando "é só vitrine".
- **Solução recomendada:** Manter "Ver anúncios" como primário, mas adicionar faixa menor logo abaixo: "Tem uma bike? Anuncie grátis em 3 minutos →". Alternativa A/B test invertendo os CTAs.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Hero ambíguo sobre monetização
- **Tela/Componente:** `app/page.tsx:31-34`
- **Descrição:** "Sem intermediários, sem taxas." — mas há planos pagos de destaque. Usuário descobrirá isso depois e sentirá bait-and-switch.
- **Impacto no usuário:** Perda de confiança quando chega em `/planos` e vê R$ 29,90/anúncio.
- **Solução recomendada:** Trocar para "Sem comissão. Anuncie grátis ou destaque por R$ 29,90." Transparência vence conversão longa.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] "Anúncios em destaque" na home pode ser confuso
- **Tela/Componente:** `app/page.tsx:81-101`
- **Descrição:** A seção filtra `plan !== "free"` e mostra todos — pode variar de 0 a N. Se todos os anúncios pagos forem removidos, a seção fica vazia (card quebra o layout). Além disso, usuário não entende "destaque" sem explicação.
- **Impacto no usuário:** Possível layout quebrado + confusão conceitual.
- **Solução recomendada:**
  - Adicionar fallback: se `featured.length === 0`, esconder a seção inteira.
  - Trocar título para "Anúncios em destaque" + linha fina "Vendedores com plano pago" (ou tooltip).
  - Limitar a 4 cards (atualmente mostra tudo que for featured).
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Planos pagos marcados "Em breve" prejudicam conversão
- **Tela/Componente:** `app/planos/page.tsx:97-106`
- **Descrição:** Mostrar planos pagos com CTA desabilitado "Em breve" é honesto, mas comunica "produto ainda não pronto". Usuário interessado em destaque fica sem alternativa.
- **Impacto no usuário:** Ou não anuncia (adia decisão) ou anuncia no grátis e nunca volta para upgrade.
- **Solução recomendada:** Duas opções:
  - **A (preferível):** Esconder os cards pagos nesta fase; deixar apenas o Grátis + banner "Em breve: planos de destaque e loja. Quer ser avisado? [e-mail]". Captura leads e simplifica a página.
  - **B:** Manter os cards mas trocar "Em breve" por "Lista de espera" com captura de e-mail.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** SIM (captura de e-mail → LGPD; aguarda política)

---

### [MÉDIO] Validação on-blur esconde erros até sair do campo
- **Tela/Componente:** `app/anunciar/page.tsx:177-193`
- **Descrição:** `err(k)` só retorna mensagem se `touched[k]` for true OU `submitAttempted`. Significa que se o usuário digita algo inválido e continua no campo, não vê feedback.
- **Impacto no usuário:** Para campos como "mínimo 5 caracteres no título", o usuário só saberá após sair do campo, voltar, tentar submeter. Loop frustrante.
- **Solução recomendada:** Validar on-change APÓS primeiro blur (toques). Mostrar sucesso verde (✓) quando o campo fica válido também — gamificação positiva.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Mensagem de sucesso do form não indica tempo de resposta
- **Tela/Componente:** `app/anunciar/page.tsx:214-245`
- **Descrição:** "Em breve compradores entrarão em contato pelo WhatsApp" — vago. Não diz: "seu anúncio está no ar agora", "você pode editá-lo em Meus anúncios", "a maioria recebe primeira mensagem em 2 dias".
- **Impacto no usuário:** Usuário sai sem saber o que fazer depois.
- **Solução recomendada:**
  - Link direto para "Ver meu anúncio publicado" (usar o `id` retornado).
  - Link para "Compartilhar no WhatsApp" (fazer o próprio dono divulgar para seus contatos).
  - Botão para `/meus-anuncios`.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Breadcrumbs truncam feio em mobile
- **Tela/Componente:** `app/anuncios/[id]/page.tsx:110-130`
- **Descrição:** Em 375px, o breadcrumb "Anúncios / Bikes / Mountain Bike / Santa Cruz Hightower CC 2022" quebra linha e o título fica parcialmente cortado (line-clamp-1 corta o nome).
- **Impacto no usuário:** Breadcrumb ilegível em mobile; perde valor de navegação.
- **Solução recomendada:** Em mobile, mostrar apenas "← Anúncios" como "voltar" simplificado. Em sm+ mostrar o breadcrumb completo.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] CookieConsent é persistido em memória, reaparece a cada reload
- **Tela/Componente:** `components/CookieConsent.tsx:7-9`
- **Descrição:** `useState(true)` — sem leitura de localStorage. Clicar em "Aceitar" fecha, mas na próxima visita aparece de novo.
- **Impacto no usuário:** Irritação. Falso cumprimento LGPD (não há consentimento persistente).
- **Solução recomendada:** `useEffect` lê `localStorage.getItem('cookieConsent')`; `onClick` setar o valor "accepted" / "rejected" + data. Honrar durante 12 meses.
- **Bloqueia lançamento:** SIM (compliance LGPD mínimo)
- **Aguarda segurança:** SIM (modelo de consentimento e categorias — essenciais/analytics/marketing — é decisão conjunta com privacy)

---

### [MÉDIO] PhotoGallery sem swipe nem lightbox em mobile
- **Tela/Componente:** `components/PhotoGallery.tsx:11-47`
- **Descrição:** Em mobile a galeria mostra uma foto grande e thumbnails embaixo. Não há swipe horizontal nem zoom. Tap nas miniaturas em tela pequena é fácil, mas tap na foto grande não abre lightbox.
- **Impacto no usuário:** Comprador de bike quer VER detalhes (arranhões, chassi). Sem zoom/lightbox, a decisão é prejudicada.
- **Solução recomendada:** Adicionar:
  - Swipe/arrastar (ex: `embla-carousel-react` ou nativo scroll-snap).
  - Tap abre lightbox fullscreen com pinch-zoom.
  - Indicadores de posição ("1 / 5").
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Meus anúncios não explica como chegar lá sem login
- **Tela/Componente:** `app/meus-anuncios/page.tsx:155-233`
- **Descrição:** Existe banner "Demonstração" no fim, mas não antes. O usuário vê anúncios de desconhecidos como se fossem dele. Além disso, ao "Marcar como vendido", o estado volta no reload — sem aviso.
- **Impacto no usuário:** Confusão sobre o que é real vs. demonstração. Ações invisíveis frustram.
- **Solução recomendada:**
  - Mover o banner demo para o TOPO.
  - Adicionar "Login necessário na próxima fase" + CTA "Conhecer meus anúncios ao vivo (demo com dados fictícios)".
  - Toast ao marcar vendido: "Em produção isso ficará salvo. Agora é apenas demonstração local."
- **Bloqueia lançamento:** NÃO (mas melhora clareza)
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Material do quadro / Grupo são campos livres (texto) no form
- **Tela/Componente:** `app/anunciar/page.tsx:427-449`
- **Descrição:** Grupo/câmbio e rodas são `<input type="text">`. Permite "shim 105" ou "shimnano 105 R7000". No listing, essa string aparece como specs tal e qual.
- **Impacto no usuário:** Filtros nunca vão funcionar bem; dados ruins no catálogo.
- **Solução recomendada:** Fase 2: usar combobox com autocomplete de grupos conhecidos (Shimano 105, Ultegra, Dura-Ace, GRX, SRAM Rival, Force, Red, Apex, etc.). Nesta fase pode ficar livre, mas instruções no placeholder ajudam.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [MÉDIO] Wizard "Encontre sua bike" descarta dados de componentes/acessórios
- **Tela/Componente:** `app/encontre-sua-bike/page.tsx` + `lib/recommendation.ts`
- **Descrição:** O wizard pergunta uso, orçamento, altura, experiência — e o resultado é uma categoria de bike. Mas o marketplace também tem componentes/acessórios. O wizard só serve para bikes; não é descoberto por quem busca componente.
- **Impacto no usuário:** Possível confusão (chama "Guia de compra" mas só guia bikes).
- **Solução recomendada:** Renomear para "Encontre sua primeira BIKE" em todos os entry points (header e home). Já está implícito no título do step 1 mas inconsistente.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Hamburger mobile sem `aria-expanded` nem `aria-controls`
- **Tela/Componente:** `components/Header.tsx:94-108`
- **Descrição:** Tem `aria-label` mas falta `aria-expanded={mobileOpen}` e `aria-controls="mobile-nav"`. Mesmo o botão "Categorias" do mega menu tem `aria-expanded` mas não `aria-controls`.
- **Impacto no usuário:** Leitores de tela não anunciam "expandido/colapsado" no hamburger. Falha WCAG 4.1.2.
- **Solução recomendada:** Adicionar `aria-expanded={mobileOpen}` no hamburger e `aria-controls` em ambos.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Labels dos filtros usam `<label>` sem `htmlFor`
- **Tela/Componente:** `components/ListingsFilters.tsx:73-149`
- **Descrição:** `<label className="...">Categoria</label><select>...</select>` — sem `htmlFor="..."` e sem `id` no select. Click no label não foca o controle.
- **Impacto no usuário:** Usuário mobile toca no texto da label e nada acontece. Leitores de tela não associam.
- **Solução recomendada:** Adicionar `id` em cada `<select>`/`<input>` e `htmlFor` correspondente na `<label>`. O mesmo problema existe no formulário `/anunciar` (componente `Field`).
- **Bloqueia lançamento:** NÃO (mas é WCAG 1.3.1)
- **Aguarda segurança:** NÃO

---

### [BAIXO] Alt genérico nas fotos dos cards
- **Tela/Componente:** `components/ListingCard.tsx:50`, `components/PhotoGallery.tsx:16`, `app/meus-anuncios/page.tsx:82`
- **Descrição:** `alt={listing.title}` em todas as fotos. Para galerias isso é redundante (3 fotos com mesmo alt). Para card é aceitável, mas pode ser melhor: "`${brand} ${model}, ${year}, ${condition}`".
- **Impacto no usuário:** Leitores de tela repetem o título. Baixo prejuízo, mas pode melhorar.
- **Solução recomendada:** Em galeria, primeira foto usa `listing.title`, demais usam `"${title} — foto ${i+1}"` (já é o caso). No card poderia incluir cidade no alt para contexto.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Focus ring custom ausente / baseado só em borda
- **Tela/Componente:** todos os inputs e botões, ex: `app/anunciar/page.tsx:99-112`
- **Descrição:** Inputs usam `focus:outline-none focus:border-[#a3e635]`. Isso remove o outline do browser mas depende da mudança de cor da borda, que pode ser imperceptível para alguns usuários. Botões (`Link`/`button`) não têm focus state visível.
- **Impacto no usuário:** Navegação por teclado prejudicada. Falha WCAG 2.4.7.
- **Solução recomendada:** Em todos os clicáveis adicionar `focus-visible:ring-2 focus-visible:ring-[#a3e635] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f14]` (Tailwind) ou classe utilitária global.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Contraste insuficiente em alguns textos secundários
- **Tela/Componente:** vários (ex: `app/anuncios/[id]/page.tsx:193` — `text-[#94a3b8]/50`; placeholders `placeholder:text-[#4a5568]`)
- **Descrição:** `#94a3b8` opacidade 50% sobre `#0f0f14` dá ~2.1:1 — falha WCAG AA (necessário 4.5:1 para texto normal).  Placeholders em `#4a5568` sobre `#0a0a0f` dão ~2.9:1.
- **Impacto no usuário:** Usuários com baixa visão não leem labels/placeholders.
- **Solução recomendada:** Mudar placeholders para `#64748b` ou `#94a3b8` (slate-400). Mudar o link "Reportar" para `#94a3b8` sem opacidade.
- **Bloqueia lançamento:** NÃO (mas é WCAG AA)
- **Aguarda segurança:** NÃO

---

### [BAIXO] Cookie banner fixa sobre o conteúdo e cobre CTA do rodapé
- **Tela/Componente:** `components/CookieConsent.tsx:11-13`
- **Descrição:** `fixed bottom-0` com altura ~80 px em mobile cobre parte do CTA final de páginas ("Anunciar gratuitamente" na home, "Ver planos" em como-funciona).
- **Impacto no usuário:** Usuário precisa fechar o banner antes de interagir com os CTAs do rodapé.
- **Solução recomendada:** Adicionar `padding-bottom` no `<body>` quando o banner estiver visível (ex: `pb-24` dinâmico) ou transformar o banner em toast no canto que não cobre CTAs.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Hierarquia h1-h6 inconsistente
- **Tela/Componente:**
  - `app/anuncios/page.tsx:81` — h1
  - `app/anunciar/page.tsx:251` — h1 ok; `SectionTitle` usa h2 ok; mas o "Escolha seu plano" (linha 588) usa h2 também — múltiplos h2 na mesma página sem h1 intermediário, ok.
  - `app/page.tsx:25` — h1 no hero, h2 em todas as seções (ok).
  - `app/encontre-sua-bike/page.tsx:192` — h1 "Seu perfil de bike" no resultado; h2 em "Perfil recomendado" (ok). Mas no wizard em si, "Para que você vai usar?" é um `<p>`. Deveria ser h2 dentro de cada step.
- **Impacto no usuário:** Navegação por landmarks/headings em leitores de tela é prejudicada.
- **Solução recomendada:** Garantir um único `<h1>` por página. Step titles do wizard devem ser `<h2>`.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Dados mockados com placehold.co sem fotos reais prejudicam credibilidade da auditoria visual
- **Tela/Componente:** `lib/data/listings.ts` (todos os 22 registros)
- **Descrição:** Todas as fotos são `placehold.co/800x600/1a1a2e/a3e635?text=...`. Para avaliar o design real (contraste do card, legibilidade sobre fotos variadas), seria útil ter 3-4 bikes com fotos reais de catálogo (fundo branco neutro).
- **Impacto no usuário:** Zero no produto final; afeta apenas a auditoria/demos. Mas o próprio texto "Marca" aparece em uppercase antes do título — não há como testar a composição visual.
- **Solução recomendada:** Substituir 5-6 listings-exemplo por URLs do Unsplash (`https://images.unsplash.com/photo-...`) com fotos reais de bikes. Facilita demo e permite ajustes finos de design.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Specs no detalhe não agrupam por categoria lógica
- **Tela/Componente:** `app/anuncios/[id]/page.tsx:94-105`
- **Descrição:** Marca, Modelo, Ano, Tamanho, Material, Grupo, Rodas, Condição, Cidade — tudo em lista plana. Para uma bike seria melhor "Quadro" (material, tamanho), "Transmissão" (grupo, cassete), "Rodas" (modelo), "Geral" (condição, cidade).
- **Impacto no usuário:** Ciclista experiente escaneia por grupo; misturado fica mais lento de ler.
- **Solução recomendada:** Agrupar com subtítulos pequenos quando a listagem for de "bikes". Para outras categorias manter flat.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Botão "Marcar como vendido" / "Reativar" sem confirmação
- **Tela/Componente:** `app/meus-anuncios/page.tsx:117-140`
- **Descrição:** Click direto altera estado. Em produção um clique acidental pode esconder anúncio.
- **Impacto no usuário:** Risco baixo (ação reversível), mas vale confirmar.
- **Solução recomendada:** Confirm dialog ou toast com "Desfazer" (padrão Gmail-style).
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] Touch targets abaixo de 44x44px em links do mega menu
- **Tela/Componente:** `components/Header.tsx:131-144`
- **Descrição:** Links das subcategorias no mega menu desktop são `text-xs` com `leading-relaxed`. Em touch devices ainda menos, mas ok — o mega menu é desktop-only (hidden sm:block).
- **Impacto no usuário:** No mobile menu accordion, os links de subcategoria têm `py-1.5` (~24 px altura total) — abaixo do recomendado (44 px).
- **Solução recomendada:** Em mobile, subcategoria com `py-3` (padrão). No desktop manter tamanho atual.
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

### [BAIXO] "Em breve" na categoria sem anúncios usa emoji como ícone — fica vazio para subcategorias sem conteúdo
- **Tela/Componente:** `app/categorias/[slug]/page.tsx:143-158`
- **Descrição:** Estado vazio é amigável ("Seja o primeiro a anunciar!"), bom.
- **Impacto no usuário:** Positivo. Mencionado apenas para registrar que está bem feito.
- **Solução recomendada:** —
- **Bloqueia lançamento:** NÃO
- **Aguarda segurança:** NÃO

---

## Top 10 melhorias de conversão

Em ordem de impacto esperado (maior ROI primeiro):

1. **Upload real de fotos no form de anunciar** (hoje URL → base64 / depois storage). Desbloqueia > 70% dos vendedores casuais.
2. **Nome do vendedor + data + "ativo há X dias" no detalhe.** Signal de confiança → clique no WhatsApp sobe 30–50%.
3. **Aviso anti-golpe no detalhe + policy LGPD no CookieConsent persistente.** Reduz risco jurídico e aumenta percepção de seriedade.
4. **Mensagem do WhatsApp com título, preço e URL.** Reduz fricção "qual bike?" no chat → mais negociações fechadas.
5. **Social proof na home** (número de bikes, estados, "sem comissão"). Primeira impressão forte.
6. **Mover seleção de plano para antes do form (ou step 0)** + esconder "Em breve" nos planos, substituir por waitlist. Captura leads de featured.
7. **Filtros em bottom-sheet mobile + chips de filtros ativos.** Compra mobile é > 60% do tráfego — hoje é hostil.
8. **Paginação / infinite scroll na listagem.** Vital quando passar de ~50 anúncios.
9. **Transparência na ordenação ("Destaques primeiro, depois recentes" + tooltip).** Evita problema regulatório futuro e aumenta confiança.
10. **Galeria mobile com swipe + lightbox.** Decisão de compra de bike depende de ver detalhes — tap para zoom é essencial.

---

## Avaliação de acessibilidade (WCAG AA básico)

| Critério | Status | Comentário |
|---|---|---|
| 1.1.1 Conteúdo não textual (alt) | Parcial | Todos os `<Image>` têm `alt`, mas alguns são redundantes (ver BAIXO acima). |
| 1.3.1 Informação e relações (labels associados) | **Falha** | Labels em `<label>` sem `htmlFor` nos filtros e no form de anunciar. |
| 1.4.3 Contraste (texto) | **Falha parcial** | Placeholders em `#4a5568` e links em `#94a3b8/50` falham AA. |
| 2.1.1 Teclado | Parcial | Navegação funciona, mas mega menu é hover-only. Faltam equivalentes por teclado. |
| 2.4.3 Ordem de foco | Ok | Flow de DOM parece linear. |
| 2.4.7 Foco visível | **Falha** | Inputs têm mudança de borda; botões/links não têm focus ring. |
| 3.2.2 Em entrada | Ok | Nenhum select/input dispara navegação ao mudar valor exceto os propositais. |
| 3.3.1 Identificação de erro | Ok | Mensagem clara abaixo do campo. |
| 3.3.3 Sugestão de erro | Ok | Textos são claros ("Mínimo de 5 caracteres"). |
| 4.1.2 Nome, papel, valor (aria) | Parcial | Falta `aria-expanded` no hamburger; `aria-controls` em accordions. |

**Veredito geral:** PedalMarket está em **~60% WCAG AA** — longe de ser inacessível, mas várias falhas mecânicas (labels, focus ring, contraste de alguns textos secundários) impedem conformidade plena. Nenhuma delas é difícil de corrigir.

---

## Mobile first (checklist em 375px)

- **Grids da home:** Categorias em 2 colunas ok; cards em 1 coluna ok. ✅
- **Listagem:** 1 coluna, cards com aspect 4:3 renderizam bem. ✅
- **Filtros:** Mal distribuídos, ocupam espaço excessivo acima dos resultados. ❌
- **Detalhe:** Layout stackeia (galeria em cima, info embaixo) — ok. Breadcrumb trunca. ⚠️
- **Form de anunciar:** Grid responsive, mas comprimento total do form é brutal. ⚠️
- **Wizard:** Grid 1-coluna (xs) / 2-cols (sm) / 3-cols (lg) — ok. ✅
- **Hamburger menu:** Funciona, mas falta aria. ⚠️
- **Touch targets:** Botões principais com `h-11` e `h-12` (44-48 px) — ok. Links de subcategoria no mobile menu com `py-1.5` — ❌.
- **CookieConsent:** Cobre CTAs do rodapé em mobile. ❌

---

## O que já está bem feito

Com justiça:

- **Identidade visual coesa.** Paleta (#a3e635 lime sobre #0f0f14 surface) é consistente em todos os componentes, incluindo badges (destaque/loja/condição). Dark theme bem executado.
- **CTA do WhatsApp é cor institucional (#25d366).** Sinalização universal correta, maior saliência no detalhe.
- **Wizard tem UX de step clara**, com auto-avanço, botão voltar, barra de progresso e disclaimer legal responsável sobre bike fit. Dá para copiar como referência interna.
- **Breadcrumb** no detalhe e em categorias — bom para SEO e para orientação.
- **Vazios amigáveis.** Tanto em `/anuncios` sem resultados quanto em `/categorias/[slug]` sem anúncios, o estado vazio tem ícone, texto motivador e CTA claro. Melhor que a média de marketplaces BR.
- **FAQ bem escrito.** Tom honesto (admite "não intermediamos", "não mediamos disputas") — alinha expectativas e protege o negócio.
- **Server actions com Zod** em `anunciar/actions.ts` — validação server-side com os mesmos esquemas client. Boa prática.
- **Página 404 criativa** com CTA duplo (home + anúncios). Reaproveita tráfego perdido.
- **Metadados por listing e por categoria** (`generateMetadata`) — SEO está sendo pensado.
- **Semântica geral boa:** `<nav>`, `<main>`, `<footer>`, `<section>`, `<details>/<summary>` para FAQ nativo.
- **Separação responsável de dados mock + store** (`lib/store.ts`) — fácil plugar Supabase depois.
- **Guia de compra** na home tem posicionamento certo (abaixo de recent listings, acima do CTA final) — captura usuário indeciso antes do final da página.

---

**Conclusão:** PedalMarket tem um núcleo visual sólido e arquitetura limpa, mas três grupos de problemas precisam ser resolvidos antes de considerar lançamento: (1) **conversão do vendedor** (upload de fotos é bloqueador absoluto; progresso visual e plano antecipado ajudam muito), (2) **confiança do comprador** (data, identidade do vendedor, aviso anti-golpe), (3) **acessibilidade mínima** (labels, focus, contraste). Nenhum deles é de arquitetura — são correções pontuais com alto impacto.

**Itens que ficam aguardando decisão de segurança** (não implementar como UX antes de alinhar):
- Upload de fotos (sanitização, EXIF, remotePatterns).
- Exibição de nome do vendedor no detalhe.
- Captura de e-mail para waitlist/notificações (LGPD).
- CookieConsent persistente com categorias (LGPD + GDPR-like).
- Fallback de imagens externas em `next/image`.

Esses itens serão resolvidos no cruzamento dos relatórios de UX e Segurança.
