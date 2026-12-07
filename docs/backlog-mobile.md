# Backlog Mobile/PWA — PedalMarket

> Gerado em: 2026-12-07
> Fontes: Auditoria Legal (LGPD/Marco Civil) + Auditoria de Arquitetura (PWA/Supabase)
> Itens marcados como "ALREADY FIXED" foram excluídos.

---

## 🔴 SPRINT IMEDIATO (antes do próximo deploy)

> Critério: bloqueiam o lançamento mobile ou criam responsabilidade legal imediata.

---

### LEGAL-01 — Adicionar disclosure de cache do Service Worker na Política de Privacidade

- **ID**: LEGAL-01
- **Título**: Disclosure de cache do SW na Política de Privacidade
- **Descrição**: A Política de Privacidade não menciona que o PWA utiliza um Service Worker que armazena assets e dados em cache local no dispositivo do usuário. Isso é exigido pela LGPD (transparência sobre tratamento de dados) e pelas boas práticas de privacidade em aplicações PWA.
- **Responsável**: Legal + Dev
- **Dependência**: nenhuma
- **Esforço**: P (< 2h)
- **Impacto**: legal

---

### LEGAL-02 — Incluir requisito de idade mínima (18+) nos Termos de Uso

- **ID**: LEGAL-02
- **Título**: Requisito de idade mínima nos Termos de Uso
- **Descrição**: Os Termos de Uso não estabelecem idade mínima para uso da plataforma. Como o marketplace pode envolver transações financeiras e declarações legais (antifurto), é necessário exigir explicitamente que o usuário tenha ao menos 18 anos, em conformidade com o Código Civil brasileiro.
- **Responsável**: Legal
- **Dependência**: nenhuma
- **Esforço**: P (< 2h)
- **Impacto**: legal

---

### LEGAL-03 — Adicionar link para exercício de direitos LGPD no menu mobile (hamburger)

- **ID**: LEGAL-03
- **Título**: Link de direitos LGPD no menu mobile
- **Descrição**: O menu hamburger do mobile não possui link para a página/formulário de exercício de direitos LGPD (acesso, correção, exclusão, portabilidade). A ausência desse acesso em mobile viola o princípio de acesso facilitado exigido pela LGPD, especialmente considerando que grande parte dos usuários acessa exclusivamente via mobile.
- **Responsável**: Dev + Design
- **Dependência**: nenhuma
- **Esforço**: P (< 2h)
- **Impacto**: legal + ux

---

### LEGAL-04 — Corrigir coleta de IP com porta para compliance Marco Civil art. 15

- **ID**: LEGAL-04
- **Título**: Log de IP completo (com porta) para usuários CGNAT mobile
- **Descrição**: O sistema registra apenas o IP sem a porta de origem, o que é insuficiente para identificar unicamente conexões de usuários em redes CGNAT (prática comum em operadoras mobile brasileiras). O Marco Civil da Internet (art. 15) exige o registro completo do IP:porta para permitir identificação judicial. Necessário ajustar o middleware/logger para capturar também a porta efêmera.
- **Responsável**: Dev
- **Dependência**: nenhuma
- **Esforço**: M (2–4h)
- **Impacto**: legal + segurança

---

### LEGAL-05 — Remover ou condicionar consentimento de analytics inexistentes no banner de cookies

- **ID**: LEGAL-05
- **Título**: Adequar banner de cookies a analytics reais
- **Descrição**: O banner de cookies solicita consentimento para analytics que ainda não estão implementados. Coletar consentimento para finalidades sem implementação real pode configurar enganação ao titular (LGPD art. 8º). A opção correta é remover essa categoria do banner até que o analytics esteja ativo, ou adicionar nota de que será ativado futuramente com novo aviso.
- **Responsável**: Legal + Dev
- **Dependência**: nenhuma
- **Esforço**: P (< 2h)
- **Impacto**: legal

---

### ARCH-01 — Gerar e publicar ícones PNG reais em public/icons/

- **ID**: ARCH-01
- **Título**: Ícones PWA reais em public/icons/
- **Descrição**: O manifesto PWA referencia ícones em /public/icons/ que ainda não existem como arquivos PNG reais. Isso impede a instalação correta do PWA em Android e iOS, causa erros no Lighthouse e invalida a experiência de "Add to Home Screen". Necessário gerar ícones nos tamanhos 192x192, 512x512 (e variantes maskable) e publicar na pasta correta.
- **Responsável**: Design + Dev
- **Dependência**: nenhuma
- **Esforço**: P (< 2h)
- **Impacto**: ux

---

### ARCH-02 — Versionar nome do cache do SW com build ID

- **ID**: ARCH-02
- **Título**: Cache do Service Worker versionado com build ID
- **Descrição**: O nome do cache do Service Worker não é versionado com um identificador de build, o que pode causar usuários travados em versões antigas do cache após deploys. Necessário injetar `NEXT_PUBLIC_VERCEL_DEPLOYMENT_ID` (ou equivalente) no nome do cache para garantir invalidação automática a cada deploy. Bloqueia o primeiro deploy em produção.
- **Responsável**: Dev
- **Dependência**: nenhuma
- **Esforço**: P (< 2h)
- **Impacto**: performance + ux

---

### ARCH-03 — Buffering local de filtros mobile com commit em "Ver resultados"

- **ID**: ARCH-03
- **Título**: Filtros mobile com estado local e confirmação explícita
- **Descrição**: O painel de filtros mobile atualmente aplica cada mudança imediatamente (igual ao desktop), o que causa múltiplos re-renders e má experiência em conexões lentas. É necessário implementar buffering de estado local para filtros no mobile, aplicando as mudanças apenas ao pressionar "Ver resultados", padrão UX consolidado em marketplaces mobile.
- **Responsável**: Dev
- **Dependência**: nenhuma
- **Esforço**: M (3–5h)
- **Impacto**: ux + performance

---

## 🟡 SPRINT 2 (antes do Supabase)

> Critério: melhorias de qualidade, compliance complementar e preparação de arquitetura que devem estar prontas antes da migração para Supabase.

---

### LEGAL-06 — Atualizar Política de Privacidade com menção a métricas PWA e install

- **ID**: LEGAL-06
- **Título**: Política de Privacidade: métricas de instalação PWA e browser
- **Descrição**: A Política de Privacidade não menciona que o sistema pode coletar dados de instalação do PWA (beforeinstallprompt outcome) e métricas de browser/dispositivo para fins de melhoria de produto. Necessário adicionar parágrafo específico sobre essa coleta, sua finalidade e tempo de retenção.
- **Responsável**: Legal + Dev
- **Dependência**: LEGAL-01
- **Esforço**: P (< 2h)
- **Impacto**: legal

---

### LEGAL-07 — Nota sobre compartilhamento de CPF/IP com autoridades na declaração antifurto

- **ID**: LEGAL-07
- **Título**: Disclosure de compartilhamento judicial na declaração antifurto
- **Descrição**: A declaração antifurto não informa ao usuário que CPF e IP podem ser compartilhados com autoridades policiais em caso de ordem judicial. Essa transparência é exigida pela LGPD (art. 7º, VI) e pelo Marco Civil. Necessário adicionar nota clara antes da assinatura da declaração.
- **Responsável**: Legal + Dev
- **Dependência**: LEGAL-04
- **Esforço**: P (< 2h)
- **Impacto**: legal

---

### LEGAL-08 — Garantir operacionalidade do e-mail de contato do DPO

- **ID**: LEGAL-08
- **Título**: E-mail do DPO operacional e monitorado
- **Descrição**: O e-mail de contato do Encarregado de Dados (DPO) listado na Política de Privacidade deve estar ativo e com SLA de resposta definido (máx. 15 dias úteis, conforme LGPD). Necessário validar que a caixa existe, está sendo monitorada e que há processo interno para triagem de solicitações de titulares.
- **Responsável**: Legal
- **Dependência**: nenhuma
- **Esforço**: P (< 2h)
- **Impacto**: legal

---

### LEGAL-09 — Plano de atualização dos Termos para incluir processador de pagamento

- **ID**: LEGAL-09
- **Título**: Placeholder de processador de pagamento nos Termos
- **Descrição**: Os Termos de Uso contêm placeholder "[processador de pagamento]" que deve ser substituído pelo nome real quando implementado. Criar tarefa/ticket de lembrete vinculado à implementação de pagamentos, garantindo que os Termos sejam atualizados simultaneamente ao go-live do checkout.
- **Responsável**: Legal + Dev
- **Dependência**: (ativada quando pagamentos forem implementados)
- **Esforço**: P (< 2h)
- **Impacto**: legal

---

### LEGAL-10 — Design doc do fluxo de consentimento para push notifications

- **ID**: LEGAL-10
- **Título**: Documento de design: consentimento para push notifications
- **Descrição**: Antes de implementar push notifications, é necessário elaborar o design do fluxo de consentimento (duplo opt-in recomendado), definir finalidades, frequência máxima e fluxo de opt-out. Este doc de design precede qualquer implementação técnica de VAPID ou Edge Functions.
- **Responsável**: Legal + Design + Arquiteto
- **Dependência**: nenhuma
- **Esforço**: M (3–5h)
- **Impacto**: legal + ux

---

### LEGAL-11 — Documentação de política para WebView em App Store / Google Play

- **ID**: LEGAL-11
- **Título**: Documentação de conformidade WebView para lojas de apps
- **Descrição**: Se o PWA for distribuído via WebView em App Store ou Google Play, é necessário documentar a conformidade com as políticas específicas de cada loja (Apple App Store Review Guidelines §2.5.6, Google Play Target API requirements). Preparar esse documento antes de qualquer submissão.
- **Responsável**: Legal + Arquiteto
- **Dependência**: nenhuma
- **Esforço**: M (3–6h)
- **Impacto**: legal

---

### DESIGN-01 — Corrigir contraste da cor laranja #F97316 para WCAG AA

- **ID**: DESIGN-01
- **Título**: Contraste WCAG AA para cor primária laranja
- **Descrição**: A cor primária laranja (#F97316) sobre fundo branco apresenta contraste de 3.0:1, abaixo do mínimo WCAG AA de 4.5:1 para texto normal. Necessário ajustar o tom (ex.: #C2600A ou similar) ou aplicar fundo escuro onde a cor é usada em texto, garantindo acessibilidade legal e melhor experiência para usuários com baixa visão.
- **Responsável**: Design + Dev
- **Dependência**: nenhuma
- **Esforço**: M (2–6h)
- **Impacto**: ux (acessibilidade)

---

### ARCH-04 — Design da tabela `listing_consent_audit` (separação CPF/IP)

- **ID**: ARCH-04
- **Título**: Design da tabela listing_consent_audit no schema Supabase
- **Descrição**: Desenhar a estrutura da tabela `listing_consent_audit` que armazenará CPF e IP de forma separada dos dados públicos do anúncio, com controle de acesso via RLS. Esta separação é exigida por LEGAL-04 e LEGAL-07 e é pré-requisito para a migração de dados. Incluir campos: listing_id, cpf_hash, ip_with_port, timestamp, consent_version.
- **Responsável**: Arquiteto + Legal
- **Dependência**: LEGAL-04, LEGAL-07
- **Esforço**: M (3–5h)
- **Impacto**: segurança + legal

---

### ARCH-05 — Design das políticas RLS para todas as tabelas Supabase

- **ID**: ARCH-05
- **Título**: Design das políticas Row Level Security (RLS)
- **Descrição**: Antes da migração para Supabase, definir e documentar as políticas RLS para todas as tabelas previstas (listings, users, listing_consent_audit, push_subscriptions). Este design precisa ser revisado pela equipe de segurança/arquitetura antes da implementação, garantindo que nenhum dado sensível fique exposto publicamente.
- **Responsável**: Arquiteto
- **Dependência**: ARCH-04
- **Esforço**: G (> 8h)
- **Impacto**: segurança

---

### ARCH-06 — Plano de migração de filtragem para server-side (Supabase)

- **ID**: ARCH-06
- **Título**: Plano de substituição do applyFilters client-side por filtragem Supabase
- **Descrição**: A função `applyFilters` atual roda no cliente, carregando todos os dados antes de filtrar. Desenhar a migração para queries filtradas diretamente no Supabase (WHERE clauses), com paginação server-side. Produzir documento técnico com interface de query, índices necessários e estratégia de rollout.
- **Responsável**: Arquiteto + Dev
- **Dependência**: ARCH-05
- **Esforço**: M (4–8h)
- **Impacto**: performance + segurança

---

## 🟢 FASE 2 (junto com Supabase)

> Critério: requerem Supabase ativo para serem implementadas.

---

### ARCH-07 — Migrar lib/store.ts para Supabase (P0 — bloqueador do deploy Vercel)

- **ID**: ARCH-07
- **Título**: Migração de lib/store.ts para Supabase
- **Descrição**: O store atual (`lib/store.ts`) usa dados mockados em memória/JSON. Sua migração para Supabase é o P0 que desbloqueia o deploy em produção no Vercel. Inclui: criação das tabelas, seed dos dados existentes, atualização de todos os hooks/queries que consomem o store, e validação de integridade.
- **Responsável**: Dev + Arquiteto
- **Dependência**: ARCH-05, ARCH-06
- **Esforço**: G (> 16h)
- **Impacto**: performance + segurança

---

### ARCH-08 — Migrar CPF para armazenamento seguro via listing_consent_audit

- **ID**: ARCH-08
- **Título**: Remover CPF em plaintext do JSON / migrar para tabela auditada
- **Descrição**: O CPF está atualmente armazenado em plaintext no JSON de dados. Com a migração para Supabase, mover o CPF (preferencialmente como hash one-way + dado cifrado separado) para a tabela `listing_consent_audit` com RLS restritivo. Nenhum dado de CPF deve permanecer nos dados públicos de listagem.
- **Responsável**: Dev + Arquiteto + Legal
- **Dependência**: ARCH-07, ARCH-04
- **Esforço**: G (> 8h)
- **Impacto**: segurança + legal

---

### ARCH-09 — Remover `unoptimized` das imagens após migração para Supabase Storage

- **ID**: ARCH-09
- **Título**: Habilitar otimização de imagens (remover flag unoptimized)
- **Descrição**: ListingCard e a página de detalhe usam `unoptimized` no componente Image do Next.js como workaround para imagens locais. Após migração das imagens para Supabase Storage, remover esse flag para habilitar otimização automática (WebP, lazy load, srcset), melhorando performance mobile significativamente.
- **Responsável**: Dev
- **Dependência**: ARCH-07
- **Esforço**: P (< 2h)
- **Impacto**: performance + ux

---

### ARCH-10 — Atualizar CSP e remotePatterns para hostname Supabase

- **ID**: ARCH-10
- **Título**: CSP e next.config remotePatterns atualizados para Supabase
- **Descrição**: Após definição do projeto Supabase, atualizar a Content Security Policy (headers em next.config.ts) e os `remotePatterns` do Next.js Image para incluir o hostname do Supabase Storage. Incluir `img-src` no cabeçalho CSP. Sem isso, imagens do Supabase serão bloqueadas pelo browser.
- **Responsável**: Dev
- **Dependência**: ARCH-07
- **Esforço**: P (< 2h)
- **Impacto**: segurança + ux

---

## 🔵 FASE 3 (pós-validação)

> Critério: iniciativas de escala e funcionalidades nativas, condicionadas a métricas de crescimento ou gaps confirmados.

---

### ARCH-11 — Infraestrutura de Push Notifications (VAPID + Edge Functions)

- **ID**: ARCH-11
- **Título**: Push notifications: VAPID, Edge Functions e tabela push_subscriptions
- **Descrição**: Implementar a infraestrutura completa de push notifications: geração de chaves VAPID, tabela `push_subscriptions` no Supabase com RLS, Edge Functions para envio, e integração com o fluxo de consentimento definido em LEGAL-10. Executar somente após design doc de consentimento aprovado.
- **Responsável**: Dev + Arquiteto
- **Dependência**: LEGAL-10, ARCH-07
- **Esforço**: G (> 16h)
- **Impacto**: ux + performance

---

### ARCH-12 — BackgroundSync para rascunhos de anúncios (Android)

- **ID**: ARCH-12
- **Título**: BackgroundSync para submissão de rascunhos offline (Android)
- **Descrição**: Implementar Background Sync API para permitir que rascunhos de anúncios criados offline sejam sincronizados automaticamente quando a conexão for restaurada. Feature exclusiva Android/Chrome; requer fallback adequado para iOS. Executar somente após validação de demanda via analytics.
- **Responsável**: Dev
- **Dependência**: ARCH-11, ARCH-07
- **Esforço**: G (> 8h)
- **Impacto**: ux

---

### ARCH-13 — Avaliação de Expo / React Native

- **ID**: ARCH-13
- **Título**: Avaliação de migração para Expo/React Native
- **Descrição**: Avaliar a viabilidade de migrar para Expo/React Native para suprir gaps de iOS (push notifications nativas, haptics, câmera nativa). Executar somente quando: MAU atingir 10.000+, gap de iOS push for confirmado por dados, e o custo de manutenção de dois codebases for justificável pelo crescimento.
- **Responsável**: Arquiteto + Product
- **Dependência**: ARCH-11 (gap iOS confirmado)
- **Esforço**: G (pesquisa > 16h + decisão estratégica)
- **Impacto**: ux + performance

---

## Resumo executivo

O backlog de mobile/PWA do PedalMarket contém **18 tarefas ativas** (excluídos os itens já corrigidos), distribuídas em quatro horizontes de entrega. O Sprint Imediato concentra os maiores riscos: três itens de compliance legal obrigatório (Política de Privacidade, Termos de Uso e direitos LGPD no mobile) que criam responsabilidade direta sob a LGPD e o Marco Civil, além de dois itens de arquitetura que bloqueiam o primeiro deploy em produção (ícones PWA reais e cache versionado do Service Worker). O Sprint 2 foca em qualidade e preparação de arquitetura — especialmente o design das tabelas e políticas RLS do Supabase, que são pré-requisitos inegociáveis para a migração de dados sensíveis (CPF/IP). As Fases 2 e 3 dependem do Supabase ativo e de validação de crescimento, respectivamente, e não devem ser antecipadas antes que as fases anteriores estejam concluídas e estáveis em produção.

---

*Documento gerado automaticamente pelo agente de produto PedalMarket com base nas auditorias Legal e de Arquitetura de 2026-12-07.*
