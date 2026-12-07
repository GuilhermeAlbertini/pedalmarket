# Gaps implementados — evidências

Data: 2026-12-07

## Gap #6 — Headers de segurança

**Arquivo:** `next.config.ts`

Headers ativos em todas as rotas (`source: "/(.*)"`) verificados via `curl -I`:

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' (dev); ...
```

`unsafe-eval` incluído apenas em `NODE_ENV=development` (exigido pelo React em dev).
Em produção: `script-src 'self' 'unsafe-inline'` sem unsafe-eval.

**Status:** IMPLEMENTADO ✅

---

## Gap #7 — Sitemap dinâmico

**Arquivo:** `app/sitemap.ts`

Melhorias:
- `lastModified` de rotas de grupo = `max(createdAt)` dos listings naquele grupo
- `lastModified` de rotas de subcategoria = `max(createdAt)` dos listings na subcategoria
- Listings pagos (store/featured) têm `priority` maior (0.7/0.6 vs 0.5)
- `/anunciar` removido do sitemap (não tem valor de indexação)
- `/admin` adicionado ao `robots.ts` como `disallow`

Verificado: `GET /sitemap.xml 200`

**Status:** IMPLEMENTADO ✅

---

## Gap #10 — Proteção WhatsApp

**Arquivos:** `components/ContactButton.tsx`, `app/anuncios/[id]/page.tsx`, `app/anunciar/page.tsx`

Mudanças:
1. `ContactButton` client component: constrói URL do WhatsApp no evento `onClick`, não em `href` estático
2. O número não fica em atributo `href` acessível via HTML source em SSG
3. Validação no form melhorada:
   - `regex(/^\d{10,11}$/)` — mantida
   - `.refine(ddd >= 11)` — DDD mínimo válido
   - `.refine(!allSameDigits)` — bloqueia sequências como `11111111111`
4. Mesma validação replicada no Server Action (server-side)

**Status:** IMPLEMENTADO ✅

---

## Gap #5 — Server Actions

**Arquivos:** `lib/store.ts`, `app/anunciar/actions.ts`, `app/anunciar/page.tsx`

Fluxo:
1. Form valida client-side com Zod (feedback imediato)
2. No submit válido, chama `submitListing(data)` via Server Action
3. Server Action re-valida com Zod server-side (dupla camada)
4. Persiste em `data/submitted.json` via `lib/store.ts`
5. Retorna `{ ok: true, id }` ou `{ ok: false, error }`
6. Form mostra "Publicando..." durante `useTransition`, erro de servidor se falhar

Testado: `GET /anunciar 200`, `GET /admin 200`

**Status:** IMPLEMENTADO ✅

---

## Gap #8 — Admin / moderação

**Arquivos:** `app/admin/page.tsx`, `app/admin/actions.ts`

Funcionalidades:
- Server Component com `force-dynamic` — sempre lê dados frescos
- Lista todos os anúncios enviados com status (Pendente/Publicado/Rejeitado)
- Contadores: Total, Pendentes, Publicados, Rejeitados
- Ações via Server Action: Aprovar, Rejeitar, voltar para Pendente
- WhatsApp mascarado na listagem (mostra `11 9999-****`)
- Banner de aviso: "sem autenticação nesta fase"
- `/admin` bloqueado no robots.txt

Testado: `GET /admin 200`

**Status:** IMPLEMENTADO ✅

---

## Resumo de rotas testadas

| Rota | Status HTTP |
|------|------------|
| `/` | 200 |
| `/anuncios` | 200 |
| `/anuncios/1` | 200 |
| `/anunciar` | 200 |
| `/admin` | 200 |
| `/sitemap.xml` | 200 |
