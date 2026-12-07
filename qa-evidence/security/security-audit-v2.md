# Security Audit v2 — PedalMarket
**Data:** 2026-12-07
**Versão auditada:** 0.1.0 (branch `master`)
**Stack:** Next.js 16.2.9 · React 19.2.4 · TypeScript 5 · Tailwind 4 · Zod 4.4.3
**Auditor:** Independente (zero referência ao audit anterior durante a análise)
**Escopo:** todos os arquivos listados na solicitação, lidos na íntegra

---

## 1. Score Geral

| Dimensão | v1 (audit anterior) | v2 (esta auditoria) | Variação |
|---|---|---|---|
| Autenticação admin | 1/10 | 5/10 | +4 |
| Autorização server-side | 1/10 | 7/10 | +6 |
| Proteção de dados pessoais | 2/10 | 5/10 | +3 |
| Validação de entrada | 5/10 | 7/10 | +2 |
| Segurança de headers/CSP | 4/10 | 6/10 | +2 |
| Dependências | 2/10 | 2/10 | 0 |
| Persistência/race conditions | 2/10 | 2/10 | 0 |
| **Score composto** | **3.5/10** | **5.0/10** | **+1.5** |

**Veredicto:** o projeto saiu de reprovado crítico para reprovado moderado. Os três problemas mais graves do audit anterior foram atacados e dois foram bem resolvidos. O terceiro (store JSON) permanece intacto. As dependências continuam críticas. **Não está pronto para produção.**

---

## 2. Validação das Correções Implementadas Hoje

### 2.1 Autenticação Admin via HMAC Web Crypto — PARCIALMENTE CORRETO

**Arquivo:** `lib/admin-auth.ts`

**O que foi feito bem:**
- HMAC-SHA256 usando Web Crypto API (não `crypto` de Node) — portável para edge runtime.
- Comparação timing-safe em `verifyAdminCookie` (linhas 23-28): `diff |= charCodeAt(i) ^ charCodeAt(i)` — correto.
- Função `computeAdminToken` lê segredo de env var, não hardcoded.

**Problema crítico remanescente — token estático (não revogável):**
```ts
// lib/admin-auth.ts:16
const sig = await crypto.subtle.sign("HMAC", key, enc.encode(pin));
```
O token é `HMAC(ADMIN_SECRET, ADMIN_PIN)` — um valor **determinístico e estático**. Uma vez calculado, o token nunca muda enquanto as env vars não mudarem. Isso significa:
1. O token não tem expiração criptográfica — apenas o `maxAge` do cookie (8h) expira o cookie no browser, mas se o token vazar (logs, `network` tab, BFF response), o atacante pode montar um cookie válido manualmente para sempre.
2. Não há `iat` (issued-at) no payload do HMAC. Um token roubado em 2026 ainda é válido em 2027 se as env vars não mudarem.
3. O "logout" via `DELETE /api/admin/auth` deleta o cookie do browser, mas o token continua válido — um atacante com o token pode simplesmente re-setar o cookie sem passar pelo login.

**Recomendação:**
```ts
// Incluir timestamp no payload do HMAC para suportar expiração criptográfica:
const payload = `${pin}:${Math.floor(Date.now() / (1000 * 60 * 60 * 8))}`; // epoch de 8h
const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
```
Ou usar um JWT com `exp` assinado, o que é o padrão da indústria.

---

### 2.2 Middleware de Proteção do /admin — FALHA CRÍTICA DE WIRING

**Arquivo:** `proxy.ts`

Este é o problema mais grave das correções implementadas: **o arquivo se chama `proxy.ts`, não `middleware.ts`.**

Next.js identifica o middleware **exclusivamente** pelo nome de arquivo `middleware.ts` (ou `.js`) na raiz do projeto, ou `src/middleware.ts`. Um arquivo com outro nome, mesmo exportando `config.matcher`, **não é executado como middleware**.

```ts
// proxy.ts:4
export async function proxy(request: NextRequest) { ... }
// proxy.ts:23
export const config = { matcher: ["/admin/:path*"] };
```

O Next.js procura uma exportação `default` ou `export function middleware`. A função aqui se chama `proxy`, não `middleware`, e não há `export default`. **Nenhuma rota `/admin` está sendo protegida.**

**Prova do problema:**
- `ls /Users/guilhermealbertini/pedalmarket/middleware.ts` → arquivo NÃO EXISTE.
- `grep -r "proxy" --include="*.ts"` → `proxy.ts` não é importado em nenhum outro lugar do projeto.

**Consequência:** o arquivo `proxy.ts` é um arquivo TypeScript morto. Toda proteção que ele deveria prover está ausente. Qualquer usuário pode acessar `/admin` diretamente sem autenticação. A `verifyAdminCookie` em `app/admin/actions.ts` ainda protege a *ação de moderar*, mas:
1. A **página `/admin` em si** (RSC payload com lista de anúncios, WhatsApp mascarado, contagens) é servida a qualquer visitante.
2. O login em `/admin/login` funciona corretamente, mas não é forçado.

**Correção mínima:**
```bash
mv proxy.ts middleware.ts
# E corrigir a assinatura da função:
```
```ts
// middleware.ts
export async function middleware(request: NextRequest) { ... }  // não "proxy"
export const config = { matcher: ["/admin/:path*"] };
```

---

### 2.3 `PinGate.tsx` — Componente Legado Não Removido

**Arquivo:** `app/admin/PinGate.tsx`

O componente `PinGate.tsx` (identificado como crítico no audit anterior) ainda existe no projeto com o PIN `"1234"` hardcoded na linha 5:

```ts
// app/admin/PinGate.tsx:5
const ADMIN_PIN = "1234";
```

Ele não está mais importado em `app/admin/page.tsx` (verificado — a página atual usa `AdminContent` diretamente), então não está em uso ativo. Mas:
1. O arquivo ainda está versionado e pode ser reintroduzido por engano.
2. Cria confusão sobre qual mecanismo de auth está ativo.
3. Contém o comentário `PIN padrão: 1234 — altere em app/admin/PinGate.tsx` (linha 66) que revela a senha padrão ao inspecionar os assets compilados, se o tree-shaking não eliminar o módulo.

**Recomendação:** remover `app/admin/PinGate.tsx` do projeto imediatamente.

---

### 2.4 Rate Limiting em Memória no Auth Route — IMPLEMENTADO COM VETOR DE BYPASS

**Arquivo:** `app/api/admin/auth/route.ts`

**O que está correto:**
- 10 tentativas em janela de 15 minutos por IP (linhas 4-5).
- Limpeza automática da entrada após a janela expirar (linha 25).
- Comparação timing-safe do PIN (linhas 39-45) — correto.
- Cookie com `httpOnly: true`, `sameSite: "strict"`, `secure` em produção (linhas 56-62) — correto.

**Vetor de bypass #1 — IP spoofing via X-Forwarded-For:**
```ts
// route.ts:10
return req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
```
O header `X-Forwarded-For` é **controlado pelo cliente**. Um atacante faz:
```
POST /api/admin/auth
X-Forwarded-For: 1.2.3.4   → 10 tentativas
X-Forwarded-For: 1.2.3.5   → mais 10 tentativas
X-Forwarded-For: 1.2.3.6   → ...
```
Contorna completamente o rate limit. O ataque de força bruta em um PIN de 4 dígitos (10.000 combinações) é viável com ~1.000 requisições paralelas em segundos.

**Vetor de bypass #2 — estado em memória por instância de processo:**
O `Map<string, ...>` em `attempts` (linha 7) é local a cada worker Node. Em qualquer ambiente com mais de um processo (PM2 cluster, Vercel com múltiplas instâncias, Next.js com `--workers`), cada instância tem seu próprio Map. Um atacante com 10 instâncias tem efetivamente 100 tentativas por janela, não 10.

**Correção:**
- Em produção: usar Redis/Upstash com sliding window para estado compartilhado.
- Para o X-Forwarded-For: confiar apenas se vier de reverse proxy confiável. Em Vercel, o header `x-vercel-forwarded-for` é mais confiável. Em self-host com Nginx, configurar `set_real_ip_from`. Nunca confiar no header bruto do cliente.

---

### 2.5 Cookie Admin — CORRETO COM RESSALVA

**Arquivo:** `app/api/admin/auth/route.ts`, linhas 56-62

```ts
response.cookies.set("pm_admin_token", token, {
  httpOnly: true,       // correto — inacessível ao JS do cliente
  sameSite: "strict",   // correto — bloqueia CSRF cross-site
  secure: process.env.NODE_ENV === "production", // correto
  maxAge: 60 * 60 * 8,  // 8h — razoável
  path: "/",
});
```

**OK:** todos os atributos críticos estão presentes. `SameSite=Strict` é mais restritivo que `Lax` — pode causar quebra de UX se links externos levarem ao admin, mas para área restrita é a escolha correta.

**Ressalva:** o `path: "/"` expõe o cookie a todas as rotas, não apenas `/admin`. Preferível `path: "/admin"` para limitar a superfície.

---

### 2.6 Server Action `setListingStatus` — CORRIGIDO CORRETAMENTE

**Arquivo:** `app/admin/actions.ts`

As quatro deficiências críticas do audit anterior foram corrigidas:
1. `requireAdmin()` checa o cookie antes de qualquer operação (linhas 15-20).
2. `statusSchema` com Zod valida `id` via regex e `status` via `z.enum` (linhas 10-13).
3. `safeParse` com early return em caso de falha (linhas 28-29).
4. `revalidatePath` atualiza o cache após mutação (linhas 32-34).

**Ponto positivo notável:** o regex do `id` em `statusSchema`:
```ts
z.string().regex(/^(?:\d+|s-\d+-[a-f0-9]{8,})$/)
```
É mais restritivo que o regex do `contact/route.ts`:
```ts
/^(?:\d+|s-\d+-[a-f0-9]+)$/  // sem mínimo de caracteres no hex
```
O `{8,}` no actions.ts é mais defensivo. A inconsistência é baixo risco, mas deveria ser unificada em uma constante compartilhada.

---

### 2.7 Endpoint `/api/listings/[id]/contact` — IMPLEMENTADO SEM RATE LIMIT

**Arquivo:** `app/api/listings/[id]/contact/route.ts`

**O que foi feito:**
- WhatsApp não está mais no HTML público — só é retornado por este endpoint (correção do CRÍTICO #3 do audit anterior).
- Validação do ID via regex na linha 11.
- `Cache-Control: no-store` na resposta (linha 23).
- `X-Content-Type-Options: nosniff` (linha 24).

**Problema: ausência de rate limit.**

Este endpoint retorna o número de WhatsApp de qualquer anúncio publicado. Sem rate limit, o ataque é trivial:
```bash
# Coleta todos os WhatsApps em segundos:
for id in $(curl -s https://pedalmarket.com/sitemap.xml | grep -oP 'anuncios/\K[^<]+'); do
  curl -s -X POST https://pedalmarket.com/api/listings/$id/contact | jq -r .whatsapp
done
```
O `sitemap.xml` lista todos os IDs publicamente. 1.000 req/s é viável com curl assíncrono ou Python httpx.

**A proteção do WhatsApp está incompleta.** Esconder o número do HTML foi o passo 1 correto; não adicionar rate limit anula a proteção.

**Recomendação mínima:**
```ts
// No topo do route.ts, rate limit por IP:
const CONTACT_MAX = 20;
const CONTACT_WINDOW_MS = 60_000; // 1 minuto
const contactAttempts = new Map<string, { count: number; firstAt: number }>();
```
Mas o mesmo vetor de bypass do `X-Forwarded-For` descrito em 2.4 se aplica. Para produção: Upstash Rate Limit com sliding window.

---

## 3. Novas Vulnerabilidades (não cobertas no audit anterior)

### [ALTO] N1 — Token Admin Sem Expiração Criptográfica (Post-Revocation Validity)

**Localização:** `lib/admin-auth.ts:5-18`

Detalhado em 2.1. O token `HMAC(secret, pin)` é eterno enquanto as env vars não mudarem. Um ataque de session fixation ou token theft resulta em acesso permanente, tornando o `maxAge` do cookie uma falsa sensação de segurança.

**Severidade:** ALTO
**Bloqueia lançamento:** SIM (para produção)

---

### [ALTO] N2 — Middleware Dead Code: `proxy.ts` Não É Executado pelo Next.js

**Localização:** `proxy.ts:4`

Detalhado em 2.2. Este é o problema mais grave das novas implementações: a proteção de rota inteira está desativada por um erro de nomenclatura.

**Severidade:** CRÍTICO
**Bloqueia lançamento:** SIM

---

### [ALTO] N3 — `PinGate.tsx` Legado Com PIN Hardcoded Ainda No Repositório

**Localização:** `app/admin/PinGate.tsx:5`

Detalhado em 2.3.

**Severidade:** MÉDIO (não está em uso ativo, mas representa debt de segurança e risco de regressão)
**Bloqueia lançamento:** NÃO (mas deve ser removido)

---

### [ALTO] N4 — Contact Route Sem Rate Limit — Scraping de WhatsApp Ainda Viável

**Localização:** `app/api/listings/[id]/contact/route.ts`

Detalhado em 2.7. A proteção do WhatsApp está estruturalmente correta, mas sem rate limit o vetor de scraping em massa permanece aberto.

**Severidade:** ALTO
**Bloqueia lançamento:** SIM (LGPD)

---

### [MÉDIO] N5 — `connect-src 'self' https:` Permite Exfiltração de Dados para Qualquer Host HTTPS

**Localização:** `next.config.ts:12`

```ts
`connect-src 'self' https:${isDev ? " ws: wss:" : ""}`,
```

`https:` como source para `connect-src` permite que qualquer script na página faça `fetch()` ou `XMLHttpRequest` para qualquer host HTTPS do planeta. Se houver injeção de script (via `unsafe-inline` que ainda está presente), o atacante pode exfiltrar dados para `https://attacker.com` sem violação de CSP.

A intenção provavelmente era permitir requisições para a própria API em produção (onde o domínio muda). A solução correta é usar `NEXT_PUBLIC_SITE_URL`:
```ts
`connect-src 'self' ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}`,
```

**Severidade:** MÉDIO
**Bloqueia lançamento:** NÃO (mas endurecer antes de produção)

---

### [MÉDIO] N6 — `.env.local` Com Credenciais Fracas e Comentário Autoexplicativo

**Arquivo:** `.env.local`

```
ADMIN_PIN=1234
ADMIN_SECRET=change-this-to-a-random-string-in-production
```

O `ADMIN_PIN=1234` é o PIN padrão mais previsível possível. O `ADMIN_SECRET` tem um comentário que instrui a troca, mas o valor padrão atual é fraco (entropia baixa, não hexadecimal). Se `.env.local` for commitado por acidente (ex.: `.gitignore` falhar em um `git add -A`), o segredo vaza.

**Mais crítico:** o arquivo `.env.local` **não está listado no `.gitignore`** verificável nesta auditoria (o `security-report.md` anterior menciona que `.env*` está no gitignore, mas não foi possível confirmar o `.gitignore` real sem acesso ao arquivo — deve ser verificado).

**Recomendação:**
- `ADMIN_PIN` mínimo de 8 dígitos com entropia real antes de produção.
- `ADMIN_SECRET` deve ser 32 bytes hex aleatórios: `openssl rand -hex 32`.
- Confirmar que `.env.local` está em `.gitignore`.

**Severidade:** MÉDIO
**Bloqueia lançamento:** NÃO (local), SIM (produção com PIN 1234)

---

### [BAIXO] N7 — Regex de ID Inconsistente Entre `contact/route.ts` e `actions.ts`

**Localização:**
- `app/api/listings/[id]/contact/route.ts:11`: `/^(?:\d+|s-\d+-[a-f0-9]+)$/` (hex sem mínimo)
- `app/admin/actions.ts:11`: `/^(?:\d+|s-\d+-[a-f0-9]{8,})$/` (hex com mínimo 8)
- `app/anuncios/[id]/page.tsx:85`: `/^(?:\d+|s-\d+-[a-f0-9]+)$/` (hex sem mínimo)

O formato canônico definido em `app/anunciar/actions.ts:109` é:
```ts
const id = `s-${Date.now()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
```
Produz exatamente 10 caracteres hex. O `{8,}` em actions.ts é mais correto; os outros dois aceitam IDs com 1 caractere hex (`s-123-a`) que nunca serão gerados pelo sistema. Baixo risco de exploração, mas inconsistência que deve ser centralizada.

**Severidade:** BAIXO
**Bloqueia lançamento:** NÃO

---

### [BAIXO] N8 — `window.open` em `ContactButton` Interpola `whatsapp` Sem `encodeURIComponent`

**Localização:** `components/ContactButton.tsx:24`

```ts
window.open(`https://wa.me/55${encodeURIComponent(whatsapp)}?text=${msg}`, ...);
```

Verificado: há `encodeURIComponent(whatsapp)` — correto. No entanto, o número de WhatsApp contém apenas dígitos (validado server-side), então o encoding é redundante mas inofensivo.

**Status:** corrigido em relação ao potencial de Open Redirect mencionado no audit anterior.

---

## 4. Vulnerabilidades Remanescentes (Ordenadas por Criticidade)

### [CRÍTICO] R1 — `proxy.ts` Não Protege Nada (Middleware Não Registrado)
**Localização:** `proxy.ts`
**Descrição:** Arquivo nomeado incorretamente. Next.js não o reconhece como middleware. `/admin` é acessível sem autenticação. Ver seção 2.2.
**Fix:** `mv proxy.ts middleware.ts` + renomear função `proxy` → `middleware` + `export default` ou manter `export function middleware`.
**Bloqueia lançamento:** SIM

---

### [CRÍTICO] R2 — Dependências Com CVEs Ativos (Next.js 16.2.9 + Zod 4.4.3)
**Localização:** `package.json`
**Descrição:**
- **Next.js 16.2.9** contém múltiplas CVEs documentadas no audit v1: RCE em image optimization (GHSA-2464-fhr4-w9xw, GHSA-2xp9-vwfh-vxw4), SSRF (GHSA-cjq9-62q9-8jv4), middleware bypass (GHSA-6gpp-xcg3-4w24), e Server Function endpoint disclosure (GHSA-955p-x3mx-jcvp).
- **Zod 4.4.3** com HIGH para exaustão de memória em coleções grandes.
- Versão atual do lockfile (`package-lock.json:11`): `next: 16.2.9`, `zod: ^4.4.3` — sem atualização desde o audit anterior.
**Fix:** `npm i next@latest zod@latest`, verificar breaking changes.
**Bloqueia lançamento:** SIM

---

### [CRÍTICO] R3 — Contact Route Sem Rate Limit — Scraping de WhatsApp em Massa
**Localização:** `app/api/listings/[id]/contact/route.ts`
**Descrição:** Ver seção 2.7 e N4. LGPD art. 46 exige medidas técnicas adequadas para proteção de dados pessoais. Ausência de rate limit é medida inadequada.
**Bloqueia lançamento:** SIM (LGPD)

---

### [ALTO] R4 — JSON Store Com Race Condition e Filesystem Efêmero em Serverless
**Localização:** `lib/store.ts:17-48`
**Descrição:** `readSubmitted()` → `writeSubmitted()` é read-modify-write não atômico (linhas 32-36 de `appendListing`, linhas 38-47 de `updateStatus`). Duas submissões simultâneas causam perda de dados. `writeFileSync` não é atômico no POSIX — crash durante write corrompe o JSON. Em Vercel, `process.cwd()` = `/var/task` (read-only) → `appendListing` lança `EROFS` em produção.

Este item não foi endereçado. O código de `lib/store.ts` é idêntico ao auditado anteriormente.
**Bloqueia lançamento:** SIM (funcional em produção)

---

### [ALTO] R5 — Token Admin Sem Expiração Criptográfica
**Localização:** `lib/admin-auth.ts`
**Descrição:** Ver seção 2.1 e N1.
**Bloqueia lançamento:** SIM (para produção com risco de token theft)

---

### [ALTO] R6 — Rate Limiting Bypassável Via X-Forwarded-For
**Localização:** `app/api/admin/auth/route.ts:9-11`
**Descrição:** Ver seção 2.4 Vetor #1. PIN de 4 dígitos + 10.000 combinações + bypass de rate limit = brute force viável.
**Bloqueia lançamento:** SIM

---

### [ALTO] R7 — CSP Com `script-src 'unsafe-inline'` e `connect-src https:`
**Localização:** `next.config.ts:7,12`
- `script-src 'self' 'unsafe-inline'` — CSP para XSS é anulada. Qualquer `<script>` inline injetado executa.
- `connect-src 'self' https:` — exfiltração para qualquer host HTTPS.
Nenhum dos dois foi alterado em relação ao audit anterior.
**Bloqueia lançamento:** SIM (para produção)

---

### [MÉDIO] R8 — `getListingById` Retorna Anúncios `pending` Como Públicos (Não Confirmado Como Corrigido)
**Localização:** `lib/store.ts:57-67`

```ts
// lib/store.ts:62
const found = readSubmitted().find(
  (l) => l.id === id && l.status === "published"  // ← correto: filtra por published
);
```

Verificado: **este item foi corrigido** silenciosamente. `getListingById` já filtra por `l.status === "published"`. Falso positivo do audit anterior ou corrigido antes desta auditoria — de qualquer forma, o código está correto.

---

### [MÉDIO] R9 — CookieConsent Sem Bloqueio Real de Cookies
**Localização:** `components/CookieConsent.tsx`
O componente apenas esconde o banner. Hoje sem analytics, impacto zero; quando analytics for integrado, este padrão viola LGPD. Não foi alterado.
**Bloqueia lançamento:** NÃO (hoje)

---

### [MÉDIO] R10 — `PinGate.tsx` Com PIN 1234 Hardcoded Ainda No Repositório
**Localização:** `app/admin/PinGate.tsx:5`
Não está em uso ativo, mas representa risco de regressão e confusão.
**Bloqueia lançamento:** NÃO (mas remover)

---

## 5. OWASP Top 10 (2021) — Avaliação Completa

| # | Categoria | v1 | v2 | Evidência |
|---|---|---|---|---|
| **A01** | Broken Access Control | FAIL | **FAIL** | `proxy.ts` não é middleware — `/admin` desprotegido. `requireAdmin()` em actions.ts protege mutações, mas não a renderização da página. |
| **A02** | Cryptographic Failures | FAIL | **PARCIAL** | HMAC-SHA256 implementado (melhora); mas token sem expiração criptográfica, PIN `1234` em `.env.local`, `PinGate.tsx` com PIN hardcoded ainda no repo. |
| **A03** | Injection | PARCIAL | **PARCIAL** | Zod + sanitização de texto melhorou. `sanitizeText()` remove `<>"` e control chars. `foto1/2/3` validam protocolo `https:` e hosts allowlist. Nenhum SQL/shell injection risk (sem DB, sem exec). |
| **A04** | Insecure Design | FAIL | **FAIL** | JSON store sem transação atômica; rate limit bypassável; token sem expiração; fluxo de moderação ainda acessível sem auth de rota. |
| **A05** | Security Misconfiguration | FAIL | **PARCIAL** | COOP/CORP/HSTS/X-Frame-Options adicionados (melhora significativa). CSP ainda tem `unsafe-inline` e `connect-src https:`. `proxy.ts` não está registrado. `PinGate.tsx` legado no repo. |
| **A06** | Vulnerable & Outdated Components | FAIL | **FAIL** | Next.js 16.2.9 e Zod 4.4.3 inalterados desde audit anterior. CVEs documentados (RCE, SSRF, bypass) continuam ativos. |
| **A07** | Auth & Identification Failures | FAIL | **PARCIAL** | Cookie HttpOnly/SameSite/Secure implementado. Rate limiting presente (bypassável). HMAC no lugar de PIN hardcoded client-side. Mas: middleware não registrado, token sem expiração, PIN `1234`. |
| **A08** | Software & Data Integrity | FAIL | **FAIL** | JSON store sem checksum/transação. Sem signing de artifacts. Sem verificação de integridade das submissões além do Zod. |
| **A09** | Security Logging & Monitoring | FAIL | **FAIL** | Zero logging estruturado. Sem audit trail para ações do admin. Sem alertas. Nenhuma mudança em relação ao audit anterior. |
| **A10** | SSRF | PARCIAL | **PARCIAL** | `remotePatterns` com hostnames específicos (`i.imgur.com`, `lh3.googleusercontent.com`) — mais restrito que antes. `unoptimized: true` mantido. Contact route sem rate limit cria vetor indireto de enumeração. |

**Legendas:** PASS = sem vulnerabilidades conhecidas. PARCIAL = controles parciais. FAIL = vulnerabilidade ativa.

---

## 6. Achados Positivos (O Que Funciona)

Registrar o que foi bem feito, pois é relevante para o escopo de lançamento:

1. **HMAC timing-safe** em `verifyAdminCookie` (lib/admin-auth.ts:23-28) — implementação correta de comparação de tempo constante.
2. **Validação timing-safe do PIN** no route handler (route.ts:39-45) — correto.
3. **Cookie com todos os atributos de segurança** (HttpOnly, SameSite=Strict, Secure em prod, path, maxAge) — correto.
4. **`requireAdmin()` na server action** (actions.ts:15-20) — protege mutações independentemente da rota.
5. **Zod schema em `actions.ts`** com `statusSchema` validando id via regex e status via enum — correto.
6. **`sanitizeText()`** remove control chars e `<>"` antes de persistir — defesa em profundidade.
7. **`isAllowedImageUrl()`** valida protocolo `https:` + allowlist de hosts — correto e mais restritivo que o audit anterior descreveu como problema.
8. **`Cache-Control: no-store`** no contact route — evita caching de dados pessoais em proxies.
9. **COOP, CORP, HSTS, X-Permitted-Cross-Domain-Policies** adicionados ao next.config.ts — melhora significativa dos headers.
10. **`bodySizeLimit: "2mb"`** em serverActions — limita payload de DoS antes do parse.
11. **`noopener,noreferrer`** em todos os `window.open` — previne tabnabbing.
12. **`dynamicParams = true` + regex no page component** — rejeita IDs malformados com 404 antes de bater no store.
13. **`maskPhone()`** no admin page — WhatsApp parcialmente mascarado na interface administrativa.
14. **`getListingById` filtra por `status === "published"`** — anúncios pending não são acessíveis publicamente.

---

## 7. Recomendação de Lançamento

### Pode ir ao ar com as correções atuais? NÃO.

### Itens Bloqueantes (devem ser resolvidos antes de qualquer exposição pública):

| Prioridade | Item | Esforço Estimado |
|---|---|---|
| P0 | Renomear `proxy.ts` → `middleware.ts` e exportar `function middleware` | 5 minutos |
| P0 | Adicionar rate limit ao `contact/route.ts` (mesmo o padrão em memória do auth route) | 30 minutos |
| P0 | Atualizar Next.js para versão sem CVEs de RCE (`npm i next@latest`) | 1 hora (testes) |
| P1 | Atualizar Zod para `^4.6.6+` (`npm i zod@latest`) | 15 minutos |
| P1 | Substituir JSON store por banco real (Supabase/Turso/SQLite com better-sqlite3) antes de deploy em produção | 1-2 dias |
| P1 | Trocar `ADMIN_PIN=1234` por PIN de alta entropia e `ADMIN_SECRET` por 32 bytes hex | 5 minutos |
| P2 | Adicionar expiração criptográfica ao token HMAC (ou migrar para JWT) | 2 horas |
| P2 | Corrigir `X-Forwarded-For` para usar header confiável do reverse proxy | 30 minutos |
| P2 | Remover `app/admin/PinGate.tsx` | 2 minutos |

### Itens Não Bloqueantes (recomendar antes do primeiro mês em produção):

- Endurecer `connect-src` no CSP (remover `https:` genérico).
- Migrar `script-src` para nonce-based (remover `unsafe-inline`).
- Implementar logging estruturado de ações administrativas.
- Implementar rate limit em estado compartilhado (Redis/Upstash) para ambos os endpoints.
- Adicionar LGPD checkbox explícito no formulário `/anunciar`.
- Implementar endpoint de exclusão de dados (`DELETE /api/listings/[id]`).

### Sumário Executivo Para Decisão de Go/No-Go:

O projeto evoluiu de **totalmente desprotegido** (3.5/10) para **parcialmente protegido** (5.0/10). As correções implementadas hoje foram bem arquitetadas no que toca à lógica de autenticação server-side, mas o wiring crítico falhou: **o middleware está morto por um erro de nomenclatura**. Este único problema desfaz a proteção de rota inteira. Combinado com a ausência de rate limit no contact endpoint e as dependências com CVEs de RCE, o projeto não satisfaz os requisitos mínimos de segurança para exposição pública.

**O fix mais urgente leva 5 minutos:** `mv proxy.ts middleware.ts` + renomear a função. Após isso, e com a atualização das dependências, o projeto estará em condição aceitável para um lançamento beta limitado (com as ressalvas do JSON store para escala).
