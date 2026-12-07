# PedalMarket — Guia de Configuração de Plataformas Externas

**Para usar antes do primeiro deploy em produção.**
Siga as seções na ordem em que aparecem — há dependências entre elas.

---

## Ordem de execução e dependências

```
1. GitHub         → base para tudo
2. Supabase       → banco + auth + storage (Vercel precisa das env vars)
3. Vercel         → deploy (precisa do repo GitHub + vars do Supabase)
4. Upstash        → rate limiting real (pode configurar junto com Vercel)
5. Resend         → e-mail (pode configurar depois do primeiro deploy)
6. Domínio        → DNS aponta para Vercel (Vercel já deve estar rodando)
7. Sentry         → monitoramento (após primeiro deploy funcional)
8. Analytics      → última etapa, não bloqueia nada
9. VAPID          → apenas quando implementar push notifications
```

Tempo total estimado: **5–8 horas** na primeira vez.

---

## 1. GitHub

**Tempo estimado: 20 minutos**

### 1.1 Criar repositório privado

1. Acesse github.com → New repository
2. Nome: `pedalmarket`
3. Visibilidade: **Private**
4. Não inicializar com README (o projeto já tem)

```bash
# No diretório do projeto
git init
git remote add origin git@github.com:SEU_USUARIO/pedalmarket.git
git branch -M main
git add .
git commit -m "chore: initial commit"
git push -u origin main
```

### 1.2 Estratégia de branches

```
main        → produção (protegida, só via PR)
dev         → integração — deploy de preview automático na Vercel
feature/*   → desenvolvimento de funcionalidades
hotfix/*    → correções urgentes que vão direto para main via PR
```

### 1.3 Revisar .gitignore

Adicione as seguintes entradas se ainda não existirem:

```gitignore
# Variáveis de ambiente
.env
.env.local
.env*.local
.env.production

# Dados locais com PII — NUNCA comitar
data/submitted.json
data/reports.json
data/privacy-requests.json
data/*.json

# Next.js
.next/
out/

# Dependências
node_modules/

# Misc
.DS_Store
*.pem
```

> **Crítico:** `data/*.json` contém CPFs, IPs e dados pessoais dos anunciantes.
> Mesmo em ambiente local, esses arquivos não devem entrar no histórico do git.

### 1.4 Branch protection em main

No GitHub: Settings → Branches → Add rule → `main`:

- [x] Require a pull request before merging
- [x] Require at least 1 approval
- [x] Require status checks to pass before merging (adicionar após configurar CI)
- [x] Do not allow bypassing the above settings

---

## 2. Supabase

**Tempo estimado: 90–120 minutos**
**Deve ser configurado antes da Vercel.**

### 2.1 Criar projeto

1. Acesse supabase.com → New project
2. Organization: crie ou selecione a sua
3. Nome: `pedalmarket`
4. Senha do banco: gere uma senha forte (mínimo 32 caracteres), salve no seu gerenciador de senhas
5. Região: **South America (São Paulo) — sa-east-1**
6. Pricing plan: Free (suficiente para validação; migrar para Pro antes de tráfego real)

### 2.2 Schema do banco de dados

Execute os scripts abaixo no SQL Editor do Supabase (Dashboard → SQL Editor → New query).

#### 2.2.1 Extensões necessárias

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
```

#### 2.2.2 Tabela `listings`

```sql
CREATE TABLE listings (
  id                TEXT PRIMARY KEY,         -- ex: "s-1748000000000-ab12cd34ef"
  title             TEXT NOT NULL CHECK (char_length(title) BETWEEN 5 AND 120),
  description       TEXT NOT NULL CHECK (char_length(description) BETWEEN 20 AND 2000),
  group_name        TEXT NOT NULL DEFAULT 'bikes',
  subcategory       TEXT NOT NULL,
  brand             TEXT NOT NULL CHECK (char_length(brand) BETWEEN 1 AND 60),
  model             TEXT NOT NULL CHECK (char_length(model) BETWEEN 1 AND 60),
  year              INTEGER NOT NULL CHECK (year >= 1980 AND year <= EXTRACT(YEAR FROM NOW()) + 1),
  frame_size        TEXT,
  frame_material    TEXT CHECK (frame_material IN ('carbono','aluminio','aco','titanio','outro')),
  groupset          TEXT,
  groupset_tier     TEXT CHECK (groupset_tier IN ('entry','mid','high','top')),
  drivetrain_speeds TEXT CHECK (drivetrain_speeds IN ('1','7','8','9','10','11','12','13')),
  wheelset          TEXT,
  brake_type        TEXT CHECK (brake_type IN ('disco_hidraulico','disco_mecanico','rim_brake','outro')),
  wheel_diameter    TEXT CHECK (wheel_diameter IN ('29','27_5','26','700c','650b','20','outro')),
  suspension_type   TEXT CHECK (suspension_type IN ('rigida','hardtail','dianteira_only','full_suspension')),
  serial_number     TEXT,
  accepts_trade     BOOLEAN DEFAULT FALSE,
  negotiable        BOOLEAN DEFAULT FALSE,
  price_cents       INTEGER NOT NULL CHECK (price_cents > 0 AND price_cents <= 20000000),
  condition         TEXT NOT NULL CHECK (condition IN ('novo','usado_excelente','usado_bom','usado_regular')),
  city              TEXT NOT NULL CHECK (char_length(city) BETWEEN 1 AND 60),
  state             CHAR(2) NOT NULL,
  photos            TEXT[] NOT NULL CHECK (array_length(photos, 1) >= 1),
  whatsapp          TEXT NOT NULL CHECK (whatsapp ~ '^\d{10,11}$'),
  plan              TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','featured','store')),
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','rejected')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at      TIMESTAMPTZ,
  owner_id          UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Índices para as queries mais frequentes
CREATE INDEX idx_listings_status       ON listings(status);
CREATE INDEX idx_listings_subcategory  ON listings(subcategory) WHERE status = 'published';
CREATE INDEX idx_listings_state        ON listings(state) WHERE status = 'published';
CREATE INDEX idx_listings_plan         ON listings(plan) WHERE status = 'published';
CREATE INDEX idx_listings_created_at   ON listings(created_at DESC);
CREATE INDEX idx_listings_owner_id     ON listings(owner_id);

-- Auto-update de updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

#### 2.2.3 Tabela `profiles`

```sql
CREATE TABLE profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
  whatsapp   TEXT CHECK (whatsapp ~ '^\d{10,11}$'),
  city       TEXT CHECK (char_length(city) <= 60),
  state      CHAR(2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Cria perfil automaticamente ao criar usuário
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', 'Usuário'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

#### 2.2.4 Tabela `plans`

```sql
CREATE TABLE plans (
  slug           TEXT PRIMARY KEY CHECK (slug IN ('free','featured','store')),
  name           TEXT NOT NULL,
  price_cents    INTEGER NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  duration_days  INTEGER,          -- NULL = sem expiração
  max_photos     INTEGER NOT NULL DEFAULT 1,
  max_listings   INTEGER,          -- NULL = ilimitado
  recommended    BOOLEAN NOT NULL DEFAULT FALSE,
  perks          TEXT[] NOT NULL DEFAULT '{}'
);

INSERT INTO plans (slug, name, price_cents, duration_days, max_photos, max_listings, recommended, perks) VALUES
  ('free',     'Grátis',   0,    30,   3,    1,    FALSE, ARRAY['1 anúncio ativo', '30 dias', 'Até 3 fotos']),
  ('featured', 'Destaque', 2990, 60,   8,    NULL, TRUE,  ARRAY['Destaque na busca', '60 dias', 'Até 8 fotos', 'Badge de destaque']),
  ('store',    'Loja',     9990, NULL, 15,   NULL, FALSE, ARRAY['Anúncios ilimitados', 'Sem expiração', 'Até 15 fotos', 'Página de loja']);
```

#### 2.2.5 Tabela `reports`

```sql
CREATE TABLE reports (
  id                TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  listing_id        TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reason            TEXT NOT NULL CHECK (reason IN (
                      'produto_roubado_furtado','anuncio_falso',
                      'preco_abusivo','conteudo_inadequado','outro'
                    )),
  detail            TEXT CHECK (char_length(detail) <= 500),
  reported_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reporter_ip       TEXT NOT NULL,
  reporter_ip_source TEXT NOT NULL CHECK (reporter_ip_source IN ('x-real-ip','x-forwarded-for','unknown')),
  status            TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','dismissed'))
);

CREATE INDEX idx_reports_listing_id ON reports(listing_id);
CREATE INDEX idx_reports_status     ON reports(status);
```

#### 2.2.6 Tabela `privacy_requests`

```sql
CREATE TABLE privacy_requests (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  type          TEXT NOT NULL CHECK (type IN ('access','deletion','correction','portability','revoke')),
  email         TEXT NOT NULL CHECK (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  detail        TEXT CHECK (char_length(detail) <= 1000),
  requested_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  requester_ip  TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','denied')),
  resolved_at   TIMESTAMPTZ,
  resolved_by   TEXT   -- e-mail do admin que resolveu
);

CREATE INDEX idx_privacy_requests_status ON privacy_requests(status);
CREATE INDEX idx_privacy_requests_email  ON privacy_requests(email);
```

#### 2.2.7 Tabela `listing_consent_audit`

Esta tabela armazena a trilha de auditoria de consentimento e declaração de propriedade. O CPF é armazenado apenas como hash — nunca em texto plano no banco.

```sql
CREATE TABLE listing_consent_audit (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id         TEXT NOT NULL REFERENCES listings(id) ON DELETE RESTRICT,
  owner_cpf_hash     TEXT NOT NULL,       -- SHA-256 do CPF + salt fixo de aplicação
  submitter_ip       TEXT NOT NULL,
  submitter_port     TEXT,                -- opcional; preencher se disponível no header
  submitter_ip_source TEXT NOT NULL CHECK (submitter_ip_source IN ('x-real-ip','x-forwarded-for','unknown')),
  consent_timestamp  TIMESTAMPTZ NOT NULL,
  terms_version      TEXT NOT NULL,       -- ex: "2026-12"
  consent_ip         TEXT NOT NULL,
  ownership_declared_at TIMESTAMPTZ NOT NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Esta tabela é append-only: nunca UPDATE ou DELETE
CREATE INDEX idx_consent_audit_listing_id ON listing_consent_audit(listing_id);

-- Comentário para auditoria
COMMENT ON COLUMN listing_consent_audit.owner_cpf_hash IS
  'SHA-256(CPF + APP_CPF_SALT). Nunca armazenar CPF em texto plano.';
```

> **Sobre o hash do CPF:** no código da Server Action, substitua `ownerCpf: consent.ownerCpf` pelo hash:
> ```ts
> import { createHash } from "crypto";
> const cpfHash = createHash("sha256")
>   .update(d.cpf + process.env.APP_CPF_SALT)
>   .digest("hex");
> ```
> `APP_CPF_SALT` deve ser uma string aleatória de 32+ caracteres definida como secret no Supabase e env var na Vercel. **Nunca** logar o CPF ou incluí-lo em mensagens de erro.

### 2.3 Row Level Security (RLS)

Habilite RLS em todas as tabelas e defina as políticas:

```sql
-- Habilitar RLS
ALTER TABLE listings          ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans             ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports           ENABLE ROW LEVEL SECURITY;
ALTER TABLE privacy_requests  ENABLE ROW LEVEL SECURITY;
ALTER TABLE listing_consent_audit ENABLE ROW LEVEL SECURITY;
```

#### Políticas: `listings`

```sql
-- Qualquer pessoa pode ver anúncios publicados
CREATE POLICY "listings_public_read"
  ON listings FOR SELECT
  USING (status = 'published');

-- Dono pode ver todos os seus anúncios (incluindo pending/rejected)
CREATE POLICY "listings_owner_read_own"
  ON listings FOR SELECT
  USING (auth.uid() = owner_id);

-- Usuário autenticado pode inserir (status inicial = pending)
CREATE POLICY "listings_authenticated_insert"
  ON listings FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND status = 'pending');

-- Dono pode atualizar apenas seus anúncios pending
CREATE POLICY "listings_owner_update"
  ON listings FOR UPDATE
  USING (auth.uid() = owner_id AND status = 'pending')
  WITH CHECK (auth.uid() = owner_id);

-- Apenas service_role pode publicar/rejeitar (admin)
-- As demais operações de admin usam o service_role key diretamente
-- e ignoram RLS por design do Supabase
```

#### Políticas: `profiles`

```sql
-- Perfil público (nome, cidade, estado)
CREATE POLICY "profiles_public_read"
  ON profiles FOR SELECT
  USING (TRUE);

-- Usuário só altera seu próprio perfil
CREATE POLICY "profiles_owner_all"
  ON profiles FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
```

#### Políticas: `plans`

```sql
-- Planos são públicos (read-only para todos)
CREATE POLICY "plans_public_read"
  ON plans FOR SELECT
  USING (TRUE);
```

#### Políticas: `reports`, `privacy_requests`, `listing_consent_audit`

```sql
-- Nenhum acesso direto pelo cliente: apenas service_role (server-side)
-- As políticas abaixo bloqueiam acesso anon e authenticated via client JS

CREATE POLICY "reports_deny_all_client"
  ON reports FOR ALL
  USING (FALSE);

CREATE POLICY "privacy_requests_deny_all_client"
  ON privacy_requests FOR ALL
  USING (FALSE);

CREATE POLICY "consent_audit_deny_all_client"
  ON listing_consent_audit FOR ALL
  USING (FALSE);
```

> As rotas de API (`/api/listings/[id]/report`, `/api/privacy-request`) devem usar o **service_role key** via variável de ambiente `SUPABASE_SERVICE_ROLE_KEY`, que contorna o RLS. Nunca exponha essa chave no frontend.

### 2.4 Storage buckets

No Dashboard: Storage → New bucket

#### Bucket `listing-photos`

- Nome: `listing-photos`
- Public bucket: **sim**
- Allowed MIME types: `image/jpeg, image/png, image/webp`
- Max file size: `5242880` (5 MB)

#### Bucket `private-documents`

- Nome: `private-documents`
- Public bucket: **não**
- Acesso apenas autenticado

#### Políticas de Storage

```sql
-- listing-photos: leitura pública
CREATE POLICY "listing_photos_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'listing-photos');

-- listing-photos: upload apenas por usuário autenticado (seu próprio folder)
CREATE POLICY "listing_photos_authenticated_upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'listing-photos'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- listing-photos: dono pode deletar
CREATE POLICY "listing_photos_owner_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'listing-photos'
    AND auth.uid()::TEXT = (storage.foldername(name))[1]
  );

-- private-documents: apenas service_role (sem política de cliente)
-- Acesso via signed URLs geradas server-side
```

> **Estrutura de path para fotos:** `listing-photos/{user_id}/{listing_id}/{filename}.webp`
> Isso permite a política de deleção acima funcionar corretamente.

### 2.5 Autenticação

No Dashboard: Authentication → Providers

1. **Email:** habilitar → Email confirmations: ON → Secure email change: ON
2. **Magic Link:** já incluído no provider Email — garanta que "Enable email OTP" está ON

#### Redirect URLs para PWA standalone

Em Authentication → URL Configuration:

- **Site URL:** `https://pedalmarket.com.br`
- **Additional redirect URLs:**
  ```
  https://pedalmarket.com.br/**
  https://www.pedalmarket.com.br/**
  ```

> Em modo standalone (PWA adicionada à tela inicial), o deep link de confirmação de e-mail precisa abrir o app, não o browser. Configure o campo "Redirect To" no email template para `https://pedalmarket.com.br/auth/confirm`.

#### Email templates

Authentication → Email Templates: personalize os templates de Confirm signup, Magic Link e Reset Password com a identidade visual do PedalMarket.

### 2.6 Edge Functions (esboço para fases futuras)

As Edge Functions abaixo ainda não existem; documente-as aqui para que sejam criadas no momento certo:

| Função               | Gatilho                        | Responsabilidade                                           |
|----------------------|--------------------------------|------------------------------------------------------------|
| `validate-listing`   | HTTP (chamada pela Server Action antes de inserir) | Validação extra server-side, checagem de serial duplicado |
| `notify-seller`      | Webhook no trigger de status   | Envio de e-mail via Resend quando listing é published/rejected |
| `push-notification`  | HTTP ou trigger                | Envio de Web Push via VAPID para compradores interessados  |

Estrutura de pastas no projeto (quando implementar):

```
supabase/
  functions/
    validate-listing/index.ts
    notify-seller/index.ts
    push-notification/index.ts
```

### 2.7 Variáveis de ambiente no Supabase

No Dashboard: Settings → Edge Functions → Secrets (para Edge Functions futuras):

| Secret              | Valor                                      |
|---------------------|--------------------------------------------|
| `RESEND_API_KEY`    | Obtido na seção 5                          |
| `APP_CPF_SALT`      | String aleatória 32+ chars                 |
| `VAPID_PRIVATE_KEY` | Obtido na seção 9                          |

### 2.8 Coletar as variáveis para a Vercel

No Dashboard: Settings → API:

- `NEXT_PUBLIC_SUPABASE_URL` → Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → anon public key
- `SUPABASE_SERVICE_ROLE_KEY` → service_role key (nunca expor no frontend)

---

## 3. Vercel

**Tempo estimado: 30–45 minutos**
**Requer: GitHub (seção 1) e Supabase (seção 2) concluídos.**

### 3.1 Conectar repositório

1. vercel.com → Add New Project
2. Import Git Repository → selecione `pedalmarket`
3. Framework preset: **Next.js** (detectado automaticamente)
4. Root directory: deixar em branco (`.`)

### 3.2 Build settings

A Vercel detecta automaticamente. Confirme:

| Campo            | Valor          |
|------------------|----------------|
| Build Command    | `npm run build` |
| Output Directory | `.next`        |
| Install Command  | `npm install`  |
| Node.js Version  | 20.x           |

### 3.3 Variáveis de ambiente

Configure todas as variáveis antes do primeiro deploy. Em Project Settings → Environment Variables:

| Variável                       | Ambientes             | Descrição                                                   |
|--------------------------------|-----------------------|-------------------------------------------------------------|
| `NEXT_PUBLIC_SITE_URL`         | Production, Preview   | `https://pedalmarket.com.br` (após domínio configurado)     |
| `ADMIN_PIN`                    | Production            | PIN numérico de acesso ao painel admin (mínimo 8 dígitos)   |
| `ADMIN_SECRET`                 | Production            | Secret para assinar cookies admin — string aleatória 64 chars |
| `NEXT_PUBLIC_SUPABASE_URL`     | All                   | URL do projeto Supabase                                     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`| All                   | Chave anon pública do Supabase                              |
| `SUPABASE_SERVICE_ROLE_KEY`    | Production, Preview   | Chave service_role — apenas server-side                     |
| `UPSTASH_REDIS_REST_URL`       | Production, Preview   | URL do Redis Upstash (seção 4)                              |
| `UPSTASH_REDIS_REST_TOKEN`     | Production, Preview   | Token do Redis Upstash (seção 4)                            |
| `RESEND_API_KEY`               | Production            | Chave da API Resend (seção 5)                               |
| `APP_CPF_SALT`                 | Production, Preview   | Mesmo salt usado no Supabase Secret                         |
| `SENTRY_DSN`                   | Production            | DSN do projeto Sentry (seção 7)                             |
| `SENTRY_AUTH_TOKEN`            | Production            | Token de release do Sentry (seção 7)                        |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Production            | Chave pública VAPID (seção 9)                               |

> Para Preview deployments, use valores diferentes de ADMIN_PIN/ADMIN_SECRET. Nunca compartilhe os valores de produção.

### 3.4 Domínio customizado

Após registrar o domínio (seção 6):

1. Project Settings → Domains → Add Domain → `pedalmarket.com.br`
2. A Vercel fornecerá os registros DNS para configurar no Registro.br
3. TLS é provisionado automaticamente via Let's Encrypt — não há nada a fazer

### 3.5 Regiões da Edge Network

Deixe em **Auto** (padrão). A Vercel serve do edge node mais próximo do usuário. Para Brasil, isso resulta em GRU (São Paulo) automaticamente para a maioria dos acessos.

Se quiser fixar as Serverless Functions em São Paulo: Project Settings → Functions → Region → `gru1`.

### 3.6 Service Worker e Cache-Control

O `next.config.ts` já configura `Cache-Control: no-cache, no-store, must-revalidate` para `/sw.js`. A Vercel respeita os headers definidos em `next.config.ts` — verifique após o deploy:

```bash
curl -I https://pedalmarket.com.br/sw.js | grep -i cache-control
# Esperado: cache-control: no-cache, no-store, must-revalidate
```

O service worker só funciona em HTTPS. O primeiro deploy já resolve isso via TLS automático da Vercel.

### 3.7 Configuração do CORS para o Supabase

Após ter a URL do deploy da Vercel, volte ao Supabase → Authentication → URL Configuration e adicione a URL de preview da Vercel nas Additional redirect URLs:

```
https://*.vercel.app/**
```

---

## 4. Upstash Redis (Rate Limiting)

**Tempo estimado: 20–30 minutos**
**Pode ser configurado em paralelo com a Vercel.**

### 4.1 Criar banco Redis

1. upstash.com → Create Database
2. Nome: `pedalmarket-ratelimit`
3. Região: **N. Virginia (us-east-1)** — menor latência para Vercel Functions por padrão; se usar região `gru1` na Vercel, escolha `sa-east-1`
4. TLS: **habilitado**
5. Eviction policy: `noeviction` (rate limiting requer contagens precisas)

Colete as variáveis:
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

### 4.2 Instalar dependências

```bash
npm install @upstash/ratelimit @upstash/redis
```

### 4.3 Substituir rate limiters em memória

Existem 4 rotas com rate limiting in-memory que **perdem o estado a cada cold start** na Vercel. Substitua todas pelo padrão abaixo.

#### Padrão Upstash (use em todas as rotas)

```ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv(); // lê UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN
```

#### `/app/api/listings/[id]/contact/route.ts` — antes e depois

**Remova:**
```ts
const CONTACT_MAX = 20;
const CONTACT_WINDOW_MS = 60_000;
const contactAttempts = new Map<string, { count: number; firstAt: number }>();

function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}
```

**Adicione no topo do arquivo:**
```ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(20, "1 m"),
  prefix: "pm:contact",
  analytics: true,
});

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip") ??
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}
```

**Substitua o bloco de verificação de rate limit no handler POST:**
```ts
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(req);

  const { success, limit, remaining, reset } = await ratelimit.limit(
    `contact:${ip}`
  );

  if (!success) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em 1 minuto." },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit":     String(limit),
          "X-RateLimit-Remaining": String(remaining),
          "X-RateLimit-Reset":     String(reset),
          "Retry-After":           String(Math.ceil((reset - Date.now()) / 1000)),
        },
      }
    );
  }

  // ... resto do handler sem alteração
}
```

#### Padrões para as demais rotas

| Arquivo                              | Prefix           | Limite                  |
|--------------------------------------|------------------|-------------------------|
| `/api/listings/[id]/report/route.ts` | `pm:report`      | `slidingWindow(5, "1 h")` |
| `/api/privacy-request/route.ts`      | `pm:privacy`     | `slidingWindow(3, "1 h")` |
| `/api/admin/auth/route.ts`           | `pm:admin-auth`  | `slidingWindow(10, "15 m")` |

Aplique o mesmo padrão em cada uma: importe `Ratelimit` e `Redis`, crie a instância com o prefix correspondente, substitua o bloco `const rec = attempts.get(ip)...` pela chamada `await ratelimit.limit(...)`.

### 4.4 Variáveis de ambiente

Adicione na Vercel (seção 3.3):
```
UPSTASH_REDIS_REST_URL=https://...upstash.io
UPSTASH_REDIS_REST_TOKEN=...
```

---

## 5. Resend (E-mail transacional)

**Tempo estimado: 30–45 minutos**
**Configure após o domínio estar registrado (seção 6), ou use o domínio temporário `onboarding@resend.dev` para testes.**

### 5.1 Criar conta e verificar domínio

1. resend.com → Create account
2. Domains → Add Domain → `pedalmarket.com.br`
3. O Resend fornecerá registros DNS (MX, SPF, DKIM) — configure no Registro.br (ver seção 6.3)
4. Aguarde propagação (pode levar até 48h, geralmente < 2h)

### 5.2 API Key

Resend Dashboard → API Keys → Create API Key:
- Nome: `pedalmarket-production`
- Permission: Sending access
- Domain: `pedalmarket.com.br`

Adicione na Vercel: `RESEND_API_KEY=re_...`

### 5.3 Templates de e-mail (implementar na fase de autenticação)

Crie os seguintes templates no Resend Dashboard (ou inline no código):

| Template               | Trigger                                 | Destinatário |
|------------------------|-----------------------------------------|--------------|
| `listing-approved`     | Status muda para `published`           | Vendedor     |
| `listing-rejected`     | Status muda para `rejected`            | Vendedor     |
| `privacy-confirmation` | POST em `/api/privacy-request`         | Solicitante  |

### 5.4 Integração na rota de privacy request

Instale o SDK:
```bash
npm install resend
```

No arquivo `/app/api/privacy-request/route.ts`, após salvar o pedido no Supabase, adicione:

```ts
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// Dentro do handler POST, após appendPrivacyRequest():
if (process.env.RESEND_API_KEY) {
  await resend.emails.send({
    from:    "PedalMarket <privacidade@pedalmarket.com.br>",
    to:      parsed.data.email,
    subject: "Recebemos sua solicitação de privacidade — PedalMarket",
    html: `
      <p>Olá,</p>
      <p>Recebemos sua solicitação de <strong>${parsed.data.type}</strong> de dados pessoais.</p>
      <p>Protocolo: <code>${requestId}</code></p>
      <p>Prazo legal de resposta: <strong>15 dias úteis</strong> (conforme LGPD, Art. 18).</p>
      <p>Em caso de dúvidas, responda este e-mail.</p>
      <br>
      <p>PedalMarket — privacidade@pedalmarket.com.br</p>
    `,
  });
}
```

> O `if (process.env.RESEND_API_KEY)` garante que a rota não quebre em ambiente local sem a chave.

---

## 6. Domínio

**Tempo estimado: 30 minutos de configuração + até 48h de propagação DNS**

### 6.1 Registrar `pedalmarket.com.br`

1. Acesse registro.br
2. Busque `pedalmarket.com.br` → registre com seus dados
3. Use um e-mail confiável — será usado para renovação e DV do certificado
4. Habilite DNSSEC se disponível

### 6.2 Configurar DNS para a Vercel

A Vercel fornece os registros exatos no painel após você adicionar o domínio (seção 3.4). Geralmente:

```
# Apex domain
pedalmarket.com.br.    A      76.76.21.21

# www (opcional, mas recomendado para redirecionamento)
www.pedalmarket.com.br. CNAME  cname.vercel-dns.com.
```

> Se o seu registrar não suportar CNAME no apex, use o registro A acima. A Vercel aceita os dois.

### 6.3 Configurar DNS para Resend (SPF + DKIM)

O Resend fornecerá os registros exatos, mas o formato é:

```
# SPF — adiciona ao TXT existente ou cria novo
pedalmarket.com.br.  TXT  "v=spf1 include:amazonses.com ~all"

# DKIM (o Resend fornecerá o nome e valor exatos)
resend._domainkey.pedalmarket.com.br.  TXT  "v=DKIM1; k=rsa; p=..."

# DMARC (recomendado)
_dmarc.pedalmarket.com.br.  TXT  "v=DMARC1; p=quarantine; rua=mailto:dmarc@pedalmarket.com.br"
```

### 6.4 Atualizar NEXT_PUBLIC_SITE_URL

Após o DNS propagar e o domínio estar apontando para a Vercel:

1. Vercel → Project Settings → Environment Variables
2. Atualize `NEXT_PUBLIC_SITE_URL` para `https://pedalmarket.com.br`
3. Redeploy: `vercel --prod` ou faça um push para `main`

---

## 7. Sentry (Monitoramento de erros)

**Tempo estimado: 30–45 minutos**
**Configure após o primeiro deploy funcional.**

### 7.1 Criar projeto

1. sentry.io → New Project
2. Platform: **Next.js**
3. Nome: `pedalmarket`
4. Team: seu time

### 7.2 Instalar e configurar via wizard

```bash
npx @sentry/wizard@latest -i nextjs
```

O wizard irá:
- Instalar `@sentry/nextjs`
- Criar `sentry.client.config.ts` e `sentry.server.config.ts`
- Criar `sentry.edge.config.ts` (para Middleware)
- Adicionar `withSentryConfig` em `next.config.ts`
- Criar `/app/global-error.tsx` se não existir

Aceite todas as opções padrão. O wizard faz commit automático dos arquivos — revise antes de fazer push.

### 7.3 Variáveis de ambiente

Colete no Sentry: Settings → Projects → pedalmarket → Client Keys (DSN):

```
SENTRY_DSN=https://...@o....ingest.sentry.io/...
SENTRY_AUTH_TOKEN=sntrys_...  # Settings → Auth Tokens
```

Adicione ambas na Vercel (seção 3.3).

> `SENTRY_AUTH_TOKEN` é necessário para o upload de source maps durante o build, o que permite stack traces legíveis em produção.

### 7.4 O que instrumentar

Adicione captura explícita nos pontos críticos:

```ts
import * as Sentry from "@sentry/nextjs";

// Em /app/anunciar/actions.ts — erro ao salvar no Supabase:
try {
  await supabase.from("listings").insert(listingData);
} catch (err) {
  Sentry.captureException(err, {
    tags: { area: "listing-submission" },
    extra: { listingId: id },
  });
  return { ok: false, error: "Erro ao salvar anúncio." };
}

// Em /app/api/admin/auth/route.ts — rate limit hit:
Sentry.captureMessage("Admin auth rate limit hit", {
  level: "warning",
  extra: { ip },
});

// No service worker (public/sw.js) — erros de registro são capturados
// automaticamente pelo Sentry browser SDK via sentry.client.config.ts
```

---

## 8. Analytics

**Tempo estimado: 15 minutos**

### Recomendação: Vercel Analytics

Integração zero-config, compatível com Next.js, sem cookies, sem impacto no LGPD:

```bash
npm install @vercel/analytics
```

No arquivo `/app/layout.tsx`:

```tsx
import { Analytics } from "@vercel/analytics/react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

Habilite no Vercel Dashboard: Project → Analytics → Enable.

> Vercel Analytics não usa cookies e não exige banner de consentimento sob a LGPD. Se precisar de dados mais granulares (funis, retenção, heatmaps), considere Plausible Cloud (plausible.io) como segunda opção — também sem cookies, selfhostável, e explicitamente LGPD-compliant.

---

## 9. VAPID Keys (Push Notifications — fase futura)

**Tempo estimado: 10 minutos**
**Configure apenas quando implementar push notifications.**

### 9.1 Gerar as chaves

```bash
npx web-push generate-vapid-keys
```

Saída:
```
Public Key:  BNj... (88 chars)
Private Key: abc... (43 chars)
```

### 9.2 Armazenar com segurança

| Chave                        | Onde armazenar                        |
|------------------------------|---------------------------------------|
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Vercel env var — todos os ambientes  |
| `VAPID_PRIVATE_KEY`          | Supabase Edge Function secret apenas  |

> A chave privada VAPID nunca deve ficar em variáveis de ambiente da Vercel. As Edge Functions do Supabase são o local correto para assinar os envios de push.

### 9.3 Uso futuro no service worker

```ts
// No momento de subscrever o usuário (client-side):
const registration = await navigator.serviceWorker.ready;
const subscription = await registration.pushManager.subscribe({
  userVisibleOnly: true,
  applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
});
// Envie o objeto subscription para o seu endpoint no Supabase
```

---

## Checklist de pré-produção

Use esta lista antes do primeiro deploy em `main`:

### Segurança
- [ ] `data/*.json` está no `.gitignore` e não foi commitado
- [ ] `.env.local` está no `.gitignore`
- [ ] `SUPABASE_SERVICE_ROLE_KEY` não está exposta no frontend (apenas `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- [ ] CPF é armazenado apenas como hash no banco
- [ ] RLS habilitado em todas as tabelas do Supabase
- [ ] Rate limiters substituídos por Upstash (sem estado in-memory)
- [ ] `ADMIN_PIN` tem pelo menos 8 dígitos
- [ ] `ADMIN_SECRET` tem pelo menos 64 caracteres aleatórios

### Infra
- [ ] Repositório privado no GitHub
- [ ] Branch protection configurada em `main`
- [ ] Todas as env vars configuradas na Vercel
- [ ] Deploy de preview rodando em `dev`
- [ ] `sw.js` respondendo com `Cache-Control: no-cache` em produção

### Conformidade LGPD
- [ ] Tabela `listing_consent_audit` populada a cada submissão
- [ ] Rota `/api/privacy-request` funcional e enviando e-mail de confirmação
- [ ] Política de Privacidade publicada em `/privacidade`
- [ ] Termos de Uso publicados em `/termos`

### DNS
- [ ] Registros A/CNAME apontando para a Vercel
- [ ] Registros SPF e DKIM configurados para o Resend
- [ ] HTTPS ativo e certificado válido
- [ ] `NEXT_PUBLIC_SITE_URL` atualizado após domínio configurado

---

## Resumo de variáveis de ambiente

Tabela consolidada para referência rápida:

| Variável                        | Local | Vercel Preview | Vercel Production |
|---------------------------------|-------|----------------|-------------------|
| `NEXT_PUBLIC_SITE_URL`          | `http://localhost:3001` | URL preview | `https://pedalmarket.com.br` |
| `ADMIN_PIN`                     | qualquer | diferente do prod | PIN seguro |
| `ADMIN_SECRET`                  | qualquer | diferente do prod | 64 chars aleatórios |
| `NEXT_PUBLIC_SUPABASE_URL`      | URL do projeto | mesma | mesma |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key | mesma | mesma |
| `SUPABASE_SERVICE_ROLE_KEY`     | service_role | mesma | mesma |
| `UPSTASH_REDIS_REST_URL`        | (sem rate limit local) | URL do Redis | URL do Redis |
| `UPSTASH_REDIS_REST_TOKEN`      | (sem rate limit local) | token | token |
| `RESEND_API_KEY`                | (sem e-mail local) | (sem e-mail) | `re_...` |
| `APP_CPF_SALT`                  | qualquer | mesma que prod | 32+ chars aleatórios |
| `SENTRY_DSN`                    | (opcional) | DSN | DSN |
| `SENTRY_AUTH_TOKEN`             | (não usar local) | token | token |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY`  | (fase futura) | (fase futura) | chave pública |
