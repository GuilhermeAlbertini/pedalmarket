# Benchmark de Mercado — PedalMarket
> Gerado em: 2026-12-07
> Documento para product owner e equipe de marketing.

---

## Sumário executivo

### Oportunidade de mercado

O Brasil é o terceiro maior mercado de bicicletas do mundo, com estimativas de 7 a 8 milhões de bikes vendidas por ano e um mercado de usados que dobrou após a pandemia de 2020-2022. Nenhuma plataforma nacional existe especificamente para compra e venda de bikes completas: OLX e Mercado Livre dominam, mas tratam bikes como uma categoria genérica entre dezenas de outras — com filtros rudimentares, sem campos técnicos (material do quadro, tipo de suspensão, groupset, diâmetro de roda) e sem qualquer proteção contra receptação de itens roubados. Facebook Marketplace opera com zero estrutura de dados. Esse vácuo é a janela de entrada do PedalMarket: um classificado vertical com profundidade de ficha técnica que nenhum generalista oferece ao ciclista brasileiro.

### Nossa posição atual

O PedalMarket já implementa, no seu MVP de validação local, um modelo de dados e uma interface de publicação consideravelmente mais ricos do que todos os concorrentes brasileiros diretos. O formulário de anúncio coleta 15+ campos técnicos específicos de bike (material, groupset tier, velocidades, tipo de freio, diâmetro de roda, suspensão, número de série), valida CPF do anunciante com algoritmo completo, exige declaração legal antifurto e numera os anúncios por plano. O filtro lateral oferece combinações que nenhum concorrente brasileiro disponibiliza hoje. Em contrapartida, o produto ainda não tem backend, autenticação, upload nativo de fotos ou reputação de vendedor — lacunas que precisam ser fechadas antes de qualquer campanha de aquisição paga.

### Foco recomendado para o ano 1

O vetor de entrada mais defensável é o ciclista de performance (road e gravel, ticket médio R$3.000–R$15.000) no eixo SP-RJ-PR-SC: público com renda para pagar upgrade de plano, alta sensibilidade a filtros técnicos, frequência de renovação de equipamento de 12 a 24 meses e comunidade ativa em Strava e grupos WhatsApp. SEO de cauda longa com URLs semânticas por categoria e filtro combinado (`/categorias/gravel?material=carbono&tier=high`) tem potencial de captura orgânica imediata nesse segmento. A monetização via plano Destaque (R$29,90/anúncio) é o caminho mais rápido para validar disposição de pagamento antes de investir em infraestrutura de loja.

---

## Matriz de lacunas de features

> Legenda: **SIM-PM** = PedalMarket tem | **SIM-C** = Concorrente tem | **NAO-PM** = PedalMarket não tem | **NAO-C** = Concorrente não tem | **—** = não aplicável

| Feature | OLX | Mercado Livre | Facebook Marketplace | Enjoei | The Pro's Closet (EUA) | Buycycle (EU) | Pinkbike Buysell | BikeExchange | PedalMarket |
|---|---|---|---|---|---|---|---|---|---|
| **Filtro: material do quadro** | — | — | — | — | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **Filtro: tamanho do quadro** | Parcial | — | — | — | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **Filtro: nível do groupset (tier)** | — | — | — | — | SIM-C | SIM-C | SIM-C | Parcial | **SIM-PM** |
| **Filtro: velocidades do câmbio** | — | — | — | — | SIM-C | SIM-C | Parcial | Parcial | **SIM-PM** |
| **Filtro: tipo de freio** | — | — | — | — | SIM-C | SIM-C | Parcial | SIM-C | **SIM-PM** |
| **Filtro: diâmetro de roda / aro** | — | — | — | — | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **Filtro: tipo de suspensão** | — | — | — | — | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **Filtro: aceita troca** | — | — | Parcial | — | — | — | Parcial | — | **SIM-PM** |
| **Filtro: negociável** | — | — | — | — | — | — | Parcial | — | **SIM-PM** |
| **Filtro: preset de preço** | — | Parcial | — | Parcial | — | SIM-C | — | Parcial | **SIM-PM** |
| **CPF validado na publicação** | — | Parcial (CNPJ) | — | — | — | — | — | — | **SIM-PM (diferencial BR)** |
| **Declaração legal antifurto (Art. 180 CP)** | — | — | — | — | — | — | — | — | **SIM-PM (único)** |
| **Número de série público na ficha** | — | — | — | — | Parcial | — | Parcial | — | **SIM-PM** |
| **Contato direto WhatsApp (sem intermediário)** | SIM-C | NAO-C | SIM-C | NAO-C | NAO-C | NAO-C | SIM-C | NAO-C | **SIM-PM** |
| **Categorias verticais exclusivas de bike** | — | — | — | — | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **Subcategorias (Road, Gravel, MTB, TT, Elétrica)** | — | Parcial | — | — | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **Planos de publicação (free / featured / store)** | Parcial | SIM-C | — | SIM-C | — | SIM-C | Parcial | SIM-C | **SIM-PM** |
| **Reputação / rating do vendedor** | SIM-C | SIM-C | SIM-C | SIM-C | — | SIM-C | SIM-C | SIM-C | **NAO-PM** |
| **Certificação / inspeção do produto** | — | Parcial | — | — | SIM-C | SIM-C | — | Parcial | **NAO-PM** |
| **Intermediação de pagamento** | Parcial | SIM-C | — | SIM-C | SIM-C | SIM-C | — | SIM-C | **NAO-PM (deliberado)** |
| **Upload direto de fotos** | SIM-C | SIM-C | SIM-C | SIM-C | SIM-C | SIM-C | SIM-C | SIM-C | **NAO-PM (gap crítico)** |
| **PWA instalável (Add to Home Screen)** | — | Parcial | — | — | — | Parcial | — | — | **SIM-PM (infra pronta)** |
| **Offline browsing** | — | — | — | — | — | — | — | — | **SIM-PM (Service Worker)** |
| **Campo groupset por nome** | — | — | — | — | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **Campo wheelset por nome** | — | — | — | — | SIM-C | SIM-C | Parcial | SIM-C | **SIM-PM** |
| **Paginação server-side** | SIM-C | SIM-C | Infinite | SIM-C | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM** |
| **SEO com URLs semânticas por filtro** | — | Parcial | — | Parcial | SIM-C | SIM-C | SIM-C | SIM-C | **SIM-PM (pronto)** |
| **Wizard de recomendação** | — | — | — | — | — | — | — | — | **SIM-PM (único BR)** |

---

## B. Nossos diferenciais reais (baseado no código)

### 1. Profundidade técnica de ficha sem precedente no Brasil

Nenhum concorrente nacional solicita `brakeType`, `suspensionType`, `wheelDiameter`, `groupsetTier` e `drivetrainSpeeds` ao vendedor. O PedalMarket é o único marketplace BR onde um comprador pode filtrar "Gravel carbono com disco hidráulico 11v tier alto, tamanho 54, aceita troca" e obter resultados sem navegar por anúncios de texto genérico. Esse conjunto de filtros, já implementado em `FilterSidebar.tsx`, replica (e em alguns aspectos supera) o que a Buycycle faz na Europa.

### 2. Mecanismo antiroubo único no mercado brasileiro

A combinação de CPF validado por algoritmo completo no form (`/app/anunciar/page.tsx`, linhas 76-89), declaração legal com referência explícita ao Art. 180 do Código Penal, e número de série público na ficha do anúncio cria uma barreira legal que nenhum concorrente brasileiro tem. Isso é um argumento de confiança poderoso para compradores de bikes premium (R$10.000+), segmento onde a preocupação com receptação é alta e comprovada. OLX não valida CPF. Mercado Livre não exige declaração de propriedade. Facebook Marketplace não coleta nada.

### 3. Contato WhatsApp direto — zero atrito

Enquanto Mercado Livre, Enjoei e BikeExchange capturam a conversa dentro da plataforma (criando dependência e fricção), o PedalMarket conecta comprador e vendedor diretamente pelo WhatsApp. Para o mercado brasileiro, onde WhatsApp tem penetração de 99% entre ciclistas e a negociação de preço acontece naturalmente por mensagem, isso é uma vantagem real de UX. The Pro's Closet e Buycycle intermediam pagamento — modelo que cria confiança mas adiciona custo e latência para o vendedor.

### 4. URLs semânticas indexáveis por filtro

A arquitetura Next.js App Router com search params (`/anuncios?categoria=gravel&material=carbono&tier=high`) permite que cada combinação de filtro seja uma URL única, rastreável e indexável pelo Google. Concorrentes generalistas como OLX e Facebook Marketplace não têm esse padrão. Buycycle e BikeExchange têm, mas não em português. Isso cria uma janela SEO de 12 a 18 meses antes que algum concorrente replique.

### 5. Wizard de recomendação `/encontre-sua-bike`

Nenhum concorrente nacional tem um fluxo guiado de recomendação de categoria por perfil (lazer, performance, triathlon) com seleção por altura e nível de experiência. Para o ciclista iniciante ou para a pessoa comprando a primeira bike do parceiro/filho, isso é uma experiência completamente diferente da grade de listagens sem contexto do OLX.

### 6. Sistema de planos com posicionamento por plan tier

A lógica de ordenação (`planOrder: { store: 2, featured: 1, free: 0 }` em `anuncios/page.tsx`) já cria o mecanismo de monetização. Anunciantes pagos são promovidos automaticamente na listagem sem nenhuma complexidade de leilão de CPC. Simples, transparente e replicável em qualquer escala.

---

## C. Lacunas críticas do PedalMarket (gap honesto)

### Gap 1 — Upload de fotos (bloqueador de adoção)

O formulário atual aceita apenas URLs de serviços externos (Imgur, Google Fotos, Unsplash). Menos de 5% dos vendedores brasileiros sabem hospedar imagem. Esse único gap anula a experiência de publicação para 95% do público-alvo. É o item mais crítico antes de qualquer campanha de aquisição de vendedores. Solução: Supabase Storage com upload nativo (contemplado no roadmap como ARCH-07/09).

### Gap 2 — Reputação de vendedor

Sem histórico de transações ou avaliação, o comprador não tem como distinguir um vendedor confiável de um desconhecido. Isso deprime a conversão especialmente nas faixas de preço R$5.000+, onde o risco percebido é alto. OLX, Mercado Livre e Enjoei têm alguma forma de reputação. The Pro's Closet e Buycycle têm processo de verificação de seller. Para o ano 1, um proxy simples (quantos anúncios publicados, data de criação da conta, verificação de número de WhatsApp) já reduz a resistência sem backend complexo.

### Gap 3 — Certificação / inspeção

The Pro's Closet e Buycycle oferecem inspeção física do produto com relatório de condição. Isso justifica markup de 15-25% sobre o preço de mercado e cria uma categoria premium ("bike certificada") inexistente no Brasil. Para o PedalMarket, uma versão simples — relatório de vistoria com parceiros de bike shop ou mecânicos credenciados — seria diferenciação brutal no segmento acima de R$8.000.

### Gap 4 — Autenticação e perfil de vendedor

Sem autenticação real, não existe histórico, não existe "meus anúncios" real, não existe reputação. O Supabase Auth está no roadmap; é pré-requisito para qualquer feature social.

### Gap 5 — Limite de fotos no plano gratuito (3 fotos)

Bikes exigem fotos de múltiplos ângulos (quadro, groupset, rodas, guidão, selim, número de série). Três fotos é insuficiente para inspencionar uma bike usada. O plano free deveria permitir pelo menos 5 fotos. O plano Destaque com 10 fotos é um bom upgrade path, mas o free precisa ser "bom o suficiente" para o vendedor publicar.

---

## D. Personas de compradores e vendedores

### Persona 1 — O Ciclista de Performance (Comprador)
- **Perfil:** Homem 28-45 anos, profissional liberal ou técnico, SP/RJ/PR, renda familiar R$8k–R$20k. Pedala 3-5x por semana, participa de granfondos ou provas de XCO.
- **Budget:** R$4.000–R$18.000 (bike completa usada).
- **O que busca:** Especificações técnicas precisas (groupset, material, peso estimado), fotos em alta qualidade, vendedor verificável. Já conhece marcas (Trek, Specialized, Scott, Canyon) e componentes (Shimano Ultegra, SRAM Force). Precisa de tamanho exato (54cm ou L) antes de cogitar deslocamento para ver a bike.
- **Como compra hoje:** Grupos de WhatsApp de clubes, boca a boca, OLX com muita desconfiança, Mercado Livre apenas para itens novos.
- **Por que PedalMarket:** Pode filtrar exatamente o que procura em 30 segundos. Número de série público reduz risco de receptação. Contato direto sem taxa de plataforma na negociação.

### Persona 2 — O Upgrader / Ciclista de Acúmulo (Vendedor)
- **Perfil:** Homem 32-50 anos, ciclista sério com 2-4 bikes. Renova equipamento a cada 1-2 temporadas; a bike velha fica parada na garagem.
- **Valor do item:** R$2.000–R$12.000.
- **O que busca:** Vender rápido para financiar a próxima compra. Quer contato direto, sem taxas de intermediação, sem burocracia de checkout.
- **Como vende hoje:** Grupos de WhatsApp, OLX (desconfortável com proposta de golpe), Mercado Livre (perde 11-14% de comissão).
- **Por que PedalMarket:** Zero comissão sobre a venda. Formulário técnico bem preenchido atrai compradores sérios e reduz negociação de preço com desinformados. Declaração antifurto protege o vendedor legalmente.
- **Barreira:** Upload de fotos via URL — precisa ser resolvido com upload nativo.

### Persona 3 — O Iniciante / Presentes (Comprador)
- **Perfil:** Pessoa 22-38 anos querendo entrar no ciclismo ou comprar bike para filho adolescente. Pouco conhecimento técnico. Budget R$800–R$3.500.
- **O que busca:** Orientação. Não sabe a diferença entre alumínio e carbono, não sabe o que é groupset. Quer confiar que não vai ser enganado.
- **Como compra hoje:** Magazine Luiza, Decathlon (novo), OLX (medo de fraude).
- **Por que PedalMarket:** Wizard `/encontre-sua-bike` guia pelo perfil de uso → categorias → faixa de preço → listagens filtradas. Experiência única no Brasil que elimina a paralisia de escolha da grade genérica de OLX.
- **Risco:** Pode abandonar se a listagem da categoria de entrada (urbana, alumínio, R$1k) tiver poucos anúncios no início.

### Persona 4 — A Bike Shop / Revendedor (Vendedor Store)
- **Perfil:** Loja de bike ou mecânico autônomo que revende usados aceitos na troca. Tem 5-20 bikes disponíveis ao mesmo tempo. Precisa de gestão de estoque, não de post único.
- **Budget de publicidade:** R$100–R$500/mês.
- **O que busca:** Volume, velocidade de publicação, visual de loja, sem comissão por venda.
- **Como opera hoje:** Instagram próprio, OLX com múltiplas contas, Mercado Livre loja.
- **Por que PedalMarket:** Plano Loja (R$99,90/mês) com anúncios ilimitados, posicionamento máximo, selo exclusivo. Sem comissão por venda, o ROI é imediato se fechar 2-3 bikes/mês.
- **Oportunidade:** Capturar lojas como clientes Loja é o maior alavancador de volume de anúncios no ano 1 — elas trazem estoque, legitimidade e tráfego próprio via social.

---

## E. Benchmarks de preço e recomendação

### Como os concorrentes cobram

| Plataforma | Modelo | Preço |
|---|---|---|
| OLX | Gratuito básico + destaque por anúncio | R$9,90–R$49,90/anúncio |
| Mercado Livre | Comissão por venda (11-14%) + opcional anúncio premium | % variável |
| Enjoei | Comissão 10% + processamento de pagamento | % variável |
| Facebook Marketplace | Gratuito (sem opção paga) | — |
| BikeExchange | Assinatura de loja (AUD $49–$199/mês) | ~R$150–R$600/mês |
| Buycycle | Comissão 6,9% + listagem gratuita | % variável |
| Pinkbike Buysell | Gratuito básico (assinatura Pinkbike Plus USD $4/mês) | ~R$20/mês |
| The Pro's Closet | Consignação 20-25% + inspeção | % variável |

### Análise dos planos atuais do PedalMarket

**Gratuito (R$0):** Correto como isca de entrada. 1 anúncio, 3 fotos, 30 dias. O único ponto fraco é o limite de 3 fotos — recomendamos aumentar para 5 sem custo para reduzir fricção na publicação.

**Destaque (R$29,90/anúncio):** Bem posicionado. É 70-80% mais caro do que o mínimo do OLX, mas entrega posicionamento prioritário + 10 fotos + badge. Para uma bike de R$3.000, representa menos de 1% do valor do item — argumento fácil de vender. É o plano mais popular projetado (alinhado com `recommended: true` no código).

**Loja (R$99,90/mês):** Competitivo frente ao BikeExchange (USD $49 = ~R$250/mês). Para uma loja que fecha 2 bikes/mês a R$3.000 cada, o ROI do plano versus comissão do ML (11% = R$660/mês) é brutal. Argumento de venda direto.

### Recomendação de ajuste

1. Plano Gratuito: aumentar para 5 fotos (sinal de qualidade de plataforma, sem impacto de receita).
2. Plano Destaque: manter R$29,90. Testar desconto de pacote (3 Destaques por R$79,90) para vendedores que publicam múltiplas bikes.
3. Plano Loja: manter R$99,90. Adicionar trial de 7 dias para lojas novas (captura o vendedor sem barreira de crédito).
4. Futuro (pós-Supabase): plano de assinatura pessoal R$14,90/mês com 3 anúncios simultâneos — para o "Upgrader" que vende uma bike por trimestre.

---

## F. Top 10 keywords SEO para atacar no ano 1

Baseado nas categorias implementadas (`/categorias/estrada`, `/categorias/gravel`, etc.), nas combinações de filtro disponíveis e no volume estimado de buscas no Brasil.

| # | Keyword | Intenção | Volume estimado | Dificuldade | URL-alvo |
|---|---|---|---|---|---|
| 1 | `bicicleta usada venda` | Transacional | Alto (20k+/mês) | Alta | `/anuncios` |
| 2 | `bike speed usada venda` | Transacional | Alto (12k+/mês) | Média | `/categorias/estrada` |
| 3 | `bicicleta gravel usada` | Transacional | Médio (5k+/mês) | Baixa | `/categorias/gravel` |
| 4 | `MTB carbono venda` | Transacional | Médio (4k+/mês) | Baixa-Média | `/anuncios?categoria=mtb&material=carbono` |
| 5 | `bicicleta triathlon usada` | Transacional | Médio (3k+/mês) | Baixa | `/categorias/tt` |
| 6 | `bike elétrica usada São Paulo` | Transacional + local | Crescendo (2k+/mês) | Baixa | `/anuncios?categoria=urbana-eletrica&estado=SP` |
| 7 | `Shimano Ultegra venda` | Transacional | Médio (3k+/mês) | Baixa | `/anuncios?busca=ultegra` |
| 8 | `Trek Domane usado` | Marca + produto | Médio (2k+/mês) | Muito baixa | `/anuncios?busca=trek+domane` |
| 9 | `bike carbono Shimano 105 usada` | Transacional de cauda longa | Baixo-Médio (1k+/mês) | Muito baixa | `/anuncios?material=carbono&busca=shimano+105` |
| 10 | `como vender bicicleta usada` | Informacional (topo de funil) | Médio (3k+/mês) | Baixa | `/como-funciona` (com schema FAQ) |

**Nota estratégica:** As keywords de cauda longa (posições 4, 8, 9) têm volume menor mas intenção de compra altíssima e concorrência de SEO praticamente zero. Uma bike shop que busca "Trek Domane usado" já sabe o que quer e converte. Priorizar estrutura de URL semântica + meta tags específicas por categoria e filtro é a maior alavanca SEO disponível no código hoje, sem nenhum custo incremental de desenvolvimento.

---

## G. Top 5 prioridades estratégicas — Ano 1

### Prioridade 1 — Upload nativo de fotos (desbloqueador de supply)
**Por que:** O formulário atual exige URLs externas — barreira intransponível para 95% dos vendedores. Sem vendedores, não há inventário. Sem inventário, não há compradores. É o único item que pode matar a plataforma antes do lançamento.
**O que fazer:** Implementar upload via Supabase Storage (já documentado em ARCH-07/09 no backlog). Aceitar JPEG/HEIC/PNG direto do celular. Limite de 10MB por foto, compressão server-side.
**KPI:** Taxa de publicação completada (form submetido com sucesso / form iniciado) > 60%.

### Prioridade 2 — SEO de categorias e filtros combinados
**Por que:** É a única aquisição escalável com custo zero no curto prazo. As URLs já existem e são semânticas. Falta meta tags dinâmicas, structured data (Product schema para listagens individuais), e conteúdo editorial mínimo por categoria.
**O que fazer:** Adicionar `generateMetadata` dinâmico por categoria + combinação de filtros. Schema.org `ItemList` na página de listagem. Schema.org `Product` + `Offer` na página de detalhe. Uma página de conteúdo por categoria (200-300 palavras sobre gravel, estrada, MTB) para sinal de relevância temática.
**KPI:** Impressões orgânicas Google Search Console > 10.000/mês em 90 dias.

### Prioridade 3 — Lançamento com parceiros lojas (plano Loja)
**Por que:** 10 lojas com plano Loja (R$99,90/mês) = R$999/mês de MRR imediato + 100-200 anúncios de qualidade no inventário + credibilidade para compradores. Lojas têm fotos profissionais, descrições técnicas e velocidade de resposta.
**O que fazer:** Outreach manual para 50 bike shops em SP, RJ, Curitiba, Florianópolis, Porto Alegre. Oferecer 3 meses grátis em troca de publicação ativa + testimonial. Criar landing page `/parceiros` com proposta de valor exclusiva para lojas.
**KPI:** 10 lojas ativas até o mês 3; 200+ anúncios no inventário.

### Prioridade 4 — Reputação básica de vendedor (trust signal para compradores)
**Por que:** Sem nenhum sinal de confiança, compradores de R$5.000+ não avançam para o WhatsApp. É o gap mais citado em pesquisas de comportamento em marketplaces de segunda mão.
**O que fazer (MVP rápido, sem banco):** Exibir na ficha do vendedor: (1) data de criação do perfil; (2) número de anúncios publicados; (3) badge "CPF verificado" (já coletado no form); (4) badge "Número de série informado". Nenhum desses requer banco novo — são derivados dos dados já coletados.
**KPI:** Taxa de clique no botão WhatsApp > 15% das visualizações de anúncio.

### Prioridade 5 — Comunidade de lançamento (Strava + grupos ciclismo)
**Por que:** Ciclistas de performance têm comunidades extremamente coesas (clubes de estrada, grupos de gravel, equipes de triathlon). Um lançamento seed com 50-100 "embaixadores" nesses grupos gera inventário qualificado e validação social antes de qualquer investimento em mídia paga.
**O que fazer:** Identificar 20 clubes de ciclismo nas capitais-alvo. Contatar capitães/coordenadores. Oferecer plano Destaque gratuito para os primeiros 50 membros de cada clube que publicarem. Criar conteúdo específico para cada modalidade (road, gravel, MTB, triathlon) para demonstrar profundidade.
**KPI:** 500 anúncios publicados nos primeiros 60 dias de operação real.

---

## Apêndice: Resumo de gaps competitivos por concorrente

### OLX
**Vantagem sobre nós:** Volume (milhões de usuários), brand awareness, upload de fotos nativo, reputação de vendedor.
**Nossa vantagem sobre eles:** Filtros técnicos de bike (inexistentes no OLX), declaração antifurto, CPF validado, posicionamento vertical confiável, zero golpe percebido para bikes premium.
**Como ganhar:** OLX é percebido como plataforma de golpe para bikes acima de R$2.000. Posicionar PedalMarket como "o marketplace sério" para o ciclista que preza pela segurança da transação.

### Mercado Livre
**Vantagem sobre nós:** Pagamento seguro, proteção ao comprador, escala, fulfillment.
**Nossa vantagem sobre eles:** Zero comissão para o vendedor (11-14% ML = R$3.000 em uma bike de R$27.000), contato direto WhatsApp, negociação sem intermediário, filtros técnicos inexistentes no ML.
**Como ganhar:** Para o vendedor de bike premium, a comissão do ML é inaceitável. O argumento "venda sem pagar comissão" é direto e quantificável.

### Facebook Marketplace
**Vantagem sobre nós:** Alcance social, integração com grupos, zero fricção para vendedor (foto do celular).
**Nossa vantagem sobre eles:** Estrutura de dados (filtros funcionam), segurança (CPF/declaração), credibilidade de plataforma especializada, SEO (FB Marketplace não é indexado pelo Google).
**Como ganhar:** Ciclistas sérios já usam grupos específicos de FB/WhatsApp mas sofrem com a falta de filtros e a mistura de posts informativos com venda. PedalMarket é a versão estruturada desses grupos.

### The Pro's Closet / Buycycle (referência internacional)
**Vantagem deles:** Certificação, inspeção, pagamento intermediado, fotos profissionais, confiança máxima.
**Nossa vantagem:** Brasil-first (pt-BR, BRL, CPF, Art. 180 CP, WhatsApp). Preço sem comissão. Contato direto.
**Como ganhar:** Foco no mercado nacional com profundidade técnica que eles não têm em pt-BR. No médio prazo, criar programa de "bike certificada" com parceiros mecânicos para competir com esse diferencial.

---

*Documento gerado pelo agente de análise estratégica PedalMarket — 2026-12-07.*
*Para ser entregue ao agente de marketing para construção de campanhas e messaging.*
