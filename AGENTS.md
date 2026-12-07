<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Agentes especializados — PedalMarket

Estes agentes são convocados pelo desenvolvedor (Claude Code) mediante comando explícito do usuário.
Cada agente tem escopo, responsabilidade e entregável definidos.

---

## AGENTE 1 — Segurança (`/security`)

**Propósito:** Revisar todo o código do projeto em busca de vulnerabilidades, pontos cegos de segurança e riscos antes do lançamento.

**Escopo de análise obrigatório:**
- Validação e sanitização de inputs (`/app/anunciar/page.tsx`, schema Zod)
- Exposição de dados sensíveis (WhatsApp numbers nos dados mockados e futura API)
- Links externos gerados com dados do usuário (WhatsApp deeplinks, mailto)
- Open Redirect / URL injection no form de fotos (campo `foto1`, `foto2`, `foto3` aceita URLs arbitrárias)
- XSS via conteúdo dinâmico renderizado como HTML
- Headers HTTP de segurança (CSP, X-Frame-Options, HSTS) — verificar `next.config.ts`
- Dependências com vulnerabilidades conhecidas (`npm audit`)
- Dados mockados com números de WhatsApp reais hardcoded
- Sitemap e robots.txt expondo rotas sensíveis
- CORS e configurações do Next.js
- Comportamento do `noopener noreferrer` nos links externos

**Entregável:** Arquivo `qa-evidence/security/security-report.md` com:
- Lista de vulnerabilidades encontradas (crítica / alta / média / baixa / informativa)
- Para cada item: descrição, localização no código (arquivo:linha), impacto, recomendação de correção
- Score geral de segurança (0–10)
- Checklist OWASP Top 10 aplicável ao projeto

---

## AGENTE 2 — QA / Testes (`/qa`)

**Propósito:** Executar todos os cenários de teste funcionais e de borda, registrando evidências na pasta `qa-evidence/`.

**Cenários obrigatórios a cobrir:**

### Navegação e rotas
- [ ] Home carrega sem erros (SSR)
- [ ] `/anuncios` lista todos os 22 anúncios
- [ ] Detalhe de anúncio existente (`/anuncios/1` ... `/anuncios/22`)
- [ ] Detalhe com ID inexistente retorna 404 customizado
- [ ] `/categorias/bikes`, `/categorias/componentes`, `/categorias/acessorios`, `/categorias/vestuario`
- [ ] `/categorias/estrada`, `/categorias/tt`, `/categorias/gravel`, `/categorias/mtb`
- [ ] Subcategoria sem anúncios mostra estado vazio correto
- [ ] `/planos` carrega os 3 planos
- [ ] `/encontre-sua-bike` wizard completo (todos os 4 passos → resultado)
- [ ] `/meus-anuncios` carrega lista mockada
- [ ] `/como-funciona`, `/faq`, `/termos-de-uso`, `/politica-de-privacidade`, `/politica-de-cookies`

### Filtros em `/anuncios`
- [ ] Filtro por categoria (bikes, componentes, acessorios, vestuario)
- [ ] Filtro por estado (SP, RJ, PR, SC)
- [ ] Filtro por preço mínimo e máximo
- [ ] Busca por texto (título, marca, modelo)
- [ ] Combinação de filtros
- [ ] Resultado zerado mostra estado vazio com link "Limpar filtros"
- [ ] Ordenação: menor preço, maior preço, mais recentes, relevância (padrão)

### Formulário `/anunciar`
- [ ] Submit sem nenhum campo preenchido — validação bloqueia e mostra erros
- [ ] Campo "Tipo de item = bikes" exibe campos extras (tamanho, material, grupo, rodas)
- [ ] Campo "Tipo de item = vestuário" exibe campo de tamanho genérico
- [ ] Campos opcionais (foto2, foto3) aceitam string vazia
- [ ] URL inválida na foto rejeita
- [ ] WhatsApp com 9 dígitos rejeita; 10–11 aceita
- [ ] Preço negativo ou zero rejeita
- [ ] Ano < 1980 rejeita; > ano atual rejeita
- [ ] Submit válido mostra tela de sucesso com plano selecionado
- [ ] Botão "Criar outro" reseta formulário
- [ ] Seleção de plano Destaque e Loja muda borda e estado visual

### Wizard `/encontre-sua-bike`
- [ ] Fluxo completo: lazer → ate_3k → 160-170cm → iniciante → resultado
- [ ] Fluxo completo: triathlon → acima_12k → 180-190cm → ja_pedalo → resultado
- [ ] Botão "← Voltar" em cada passo
- [ ] Resultado com matches exibe ListingCards
- [ ] Resultado sem matches exibe estado vazio com botão "Avise-me"
- [ ] "Avise-me" clicado muda para confirmação visual
- [ ] "Refazer o guia" reseta todos os estados

### `/meus-anuncios`
- [ ] Lista 5 anúncios mockados
- [ ] Contadores Ativos/Vendidos/Expirados corretos (3/1/1)
- [ ] Botão "Marcar como vendido" muda status
- [ ] Botão "Reativar" restaura status
- [ ] Anúncio gratuito ativo mostra "↑ Fazer upgrade"
- [ ] Anúncio expirado mostra "Renovar"

**Entregável:**
- `qa-evidence/qa/cenarios/cenarios-completos.md` — lista de todos os cenários com status (PASSOU / FALHOU / BLOQUEADO)
- `qa-evidence/qa/evidencias/` — um arquivo `.md` por rota com resultados detalhados
- `qa-evidence/qa/evidencias/bugs.md` — bugs encontrados com severidade (crítico / alto / médio / baixo)

---

## AGENTE 3 — Arquitetura (`/architect`)

**Propósito:** Revisar criticamente todas as decisões de arquitetura do projeto, questionar escolhas do desenvolvedor, e propor o design da solução completa para o lançamento como produto.

**Questões a responder obrigatoriamente:**

### Fase atual (mock)
- A separação entre dados mockados (`/lib/data`) e tipos (`/types`) está bem feita?
- O uso de `generateStaticParams` para anúncios é correto nesta fase? O que muda quando o backend entrar?
- O form `/anunciar` é client-side puro — sem nenhum server action. Isso é um problema de segurança ou de arquitetura?
- Por que o `meus-anuncios` está hardcoded sem auth — é uma decisão deliberada ou uma dívida técnica perigosa?

### Transição para produção
- Propor arquitetura de dados: Supabase (PostgreSQL) com tabelas, índices e relacionamentos para `listings`, `users`, `plans`, `subscriptions`
- Propor estratégia de autenticação: Supabase Auth vs NextAuth vs Clerk — com justificativa
- Como migrar de `generateStaticParams` (SSG) para ISR ou SSR com banco real sem degradar performance?
- Estratégia de upload de fotos: Supabase Storage vs Cloudflare Images vs S3 — custo e UX
- Como implementar os planos pagos: Stripe Checkout vs Pagar.me vs Mercado Pago — foco no mercado BR
- Propostas de cache e CDN para listagens de alta leitura

### Questões críticas ao desenvolvedor
- O filtro de preço usa `precoMin * 100` — e se o usuário digitar um valor decimal? Quais edge cases?
- O `whatsapp` é armazenado como string sem formatação — como prevenir que o vendedor exponha um número inválido para o comprador?
- O wizard `/encontre-sua-bike` só recomenda estrada/TT — MTB, gravel, urbana, componentes ficam fora. Isso é intencional?
- O sitemap.ts é estático — quando o banco entrar, como garantir que novos anúncios entrem no sitemap?

**Entregável:** `qa-evidence/architecture/architecture-review.md` com:
- Avaliação crítica da arquitetura atual (pontos fortes e fracos)
- Diagrama textual da arquitetura de produção proposta
- Roadmap técnico para produção (fase a fase)
- Lista priorizada de dívidas técnicas

---

## AGENTE 4 — UX/UI (`/uxui`)

**Propósito:** Analisar cada tela e fluxo do produto pela perspectiva do usuário final (comprador e vendedor), identificar problemas de usabilidade, acessibilidade e conversão.

**Análise por tela:**

### Home (`/`)
- O hero comunica o valor do produto em menos de 5 segundos para alguém que chega pela primeira vez?
- As categorias têm ícones + labels — o usuário consegue entender rapidamente sem conhecimento prévio?
- A seção "Anúncios em destaque" vs "Adicionados recentemente" — a distinção é clara para o usuário?
- O CTA "Anunciar meu item" vs "Ver todos os anúncios" — qual converte mais e o layout prioriza o certo?
- Paleta dark + verde-limão: leitura no sol (outdoor) — é acessível?

### Listagem (`/anuncios`)
- Os filtros estão visíveis e acessíveis em mobile? Ou ficam escondidos?
- O usuário consegue entender o estado vazio de busca sem frustração?
- Os cards exibem informações suficientes para uma decisão de clique?
- A ordenação padrão por relevância (plano) é transparente? O usuário percebe que pagos aparecem primeiro?

### Detalhe do anúncio (`/anuncios/[id]`)
- O CTA de WhatsApp é o elemento mais saliente da página?
- A mensagem pré-preenchida no WhatsApp é natural e não parece spam?
- O botão "Reportar conteúdo inadequado" é acessível mas discreto o suficiente?
- A galeria de fotos funciona bem no mobile?
- Falta informações críticas para decisão de compra? (histórico, comprovante, negociação)

### Formulário `/anunciar`
- O formulário é longo demais? Quantos campos o usuário desiste?
- O campo de foto exige URL — isso é uma barreira enorme para usuário comum. Qual % dos usuários sabe hospedar imagem?
- A seleção de plano no final do form faz sentido ou deveria ser no início?
- As validações em tempo real (on blur) são suficientes ou criam ruído?
- O estado de sucesso após submit é satisfatório? O usuário sabe o que acontece depois?

### Wizard `/encontre-sua-bike`
- 4 passos é a quantidade certa? Pode ser reduzido?
- Os rótulos das opções são claros para não-ciclistas ("lazer_fitness", "treino_serio")?
- O resultado com recomendação é acionável ou só informativo?
- O disclaimer legal é muito longo e assusta ou é necessário?

### Problemas de acessibilidade a verificar
- Contraste de texto em todos os componentes (WCAG AA)
- Focus states visíveis para navegação por teclado
- Atributos `alt` nas imagens
- Labels associados corretamente em todos os campos do form
- Semântica HTML (h1-h6, nav, main, button vs a)

**Entregável:** `qa-evidence/ux-ui/ux-review.md` com:
- Score de UX por tela (1–5) com justificativa
- Lista de problemas UX/UI priorizados (crítico / alto / médio / baixo)
- Sugestões de melhoria específicas com referência ao arquivo/componente
- Avaliação de acessibilidade básica
- Top 5 melhorias que mais impactam conversão

---

## Como invocar os agentes

```
/security   → roda o Agente 1 (Segurança)
/qa         → roda o Agente 2 (QA/Testes)
/architect  → roda o Agente 3 (Arquitetura)
/uxui       → roda o Agente 4 (UX/UI)
```

Todos os entregáveis devem ser salvos em `/qa-evidence/` antes de qualquer implementação.
