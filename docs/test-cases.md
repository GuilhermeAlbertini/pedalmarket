# Caderno de Testes — PedalMarket

**Última atualização:** 2026-12-08  
**Autor:** QA Engineer  
**Escopo:** Batch alertas de busca + serial anti-fraude + faixa de preço  

---

## 1. Email Alerts — `POST /api/alertas`

| # | Caso | Input | Esperado | Status |
|---|---|---|---|---|
| A-01 | Happy path | `{email, subcategoria, marca}` | `{ok: true}` 200 | ✅ |
| A-02 | Email inválido | `{email: "nao-email"}` | `{error: "E-mail inválido"}` 422 | ✅ |
| A-03 | Body vazio | `{}` | `{error: "E-mail inválido"}` 422 | ⚠️ BUG-001 |
| A-04 | Rate limit | 6ª req do mesmo IP em 1h | `{error: "Muitas tentativas..."}` 429 | ✅ |
| A-05 | Campos opcionais ausentes | `{email}` only | `{ok: true}` 200 | ✅ |
| A-06 | Campos extras desconhecidos | Prototype pollution payload | Ignorados, `{ok: true}` | ✅ |
| A-07 | Marca/estado com 10000 chars | Oversized string | Aceita sem erro | ⚠️ BUG-002 |

## 2. Confirmar Alerta — `GET /api/alertas/confirmar`

| # | Caso | Input | Esperado | Status |
|---|---|---|---|---|
| B-01 | Token válido | Token real do DB | Redirect `/anuncios?alerta=confirmado` | ✅ |
| B-02 | Token inválido curto (<10 chars) | `?token=abc` | Redirect `/anuncios?alerta=invalido` | ✅ |
| B-03 | Token inválido longo (≥10 chars) | `?token=invalid-token-xyz` | **Redirect incorreto → `confirmado`** | 🔴 BUG-003 |
| B-04 | Token ausente | sem parâmetro | Redirect `/anuncios?alerta=invalido` | ✅ |

## 3. Cancelar Alerta — `GET /api/alertas/cancelar`

| # | Caso | Input | Esperado | Status |
|---|---|---|---|---|
| C-01 | Token válido | Token real do DB | Redirect `/anuncios?alerta=cancelado` | ✅ |
| C-02 | Token inválido curto | `?token=abc` | Redirect `/anuncios?alerta=invalido` | ✅ |
| C-03 | Token inválido longo | `?token=invalid-token-xyz` | Redirect `cancelado` (sem verificar existência) | ⚠️ BUG-004 |

## 4. Serial Check — `GET /api/serial/check`

| # | Caso | Input | Esperado | Status |
|---|---|---|---|---|
| D-01 | Serial novo (não cadastrado) | `?q=SERIAL123` | `{available: true}` | ✅ (porém BUG-005) |
| D-02 | Serial muito curto (<3 chars) | `?q=AB` | `{available: true}` | ✅ |
| D-03 | Sem parâmetro | sem `q` | `{available: true}` | ✅ |
| D-04 | Serial SQL injection | `?q='; DROP TABLE listings; --` | `{available: true}` (safe) | ✅ |
| D-05 | Rate limit | 31ª req/min | `{error: "..."}` 429 | ✅ |
| D-06 | Serial duplicado ativo | Serial já no DB ativo | `{available: false, listingId}` | 🔴 BUG-005 |

## 5. Serial Denunciar — `POST /api/serial/denunciar`

| # | Caso | Input | Esperado | Status |
|---|---|---|---|---|
| E-01 | Happy path | `{serial, bo_number, notes, reported_by}` | `{ok: true}` | ✅ |
| E-02 | Serial muito curto | `{serial: "AB"}` | `{error: "..."}` 422 | ✅ |
| E-03 | Notes > 1000 chars | notes com 1001 chars | `{error: "..."}` 422 | ✅ |
| E-04 | XSS em notes | `<script>alert(1)</script>` | Aceito (armazenado), não executado no admin | ✅ |
| E-05 | Rate limit | 6ª req/hora | `{error: "..."}` 429 | ✅ |

## 6. Verificar Serial — `GET /api/verificar-serial`

| # | Caso | Input | Esperado | Status |
|---|---|---|---|---|
| F-01 | Serial não cadastrado | `?q=SERIAL_NOVO` | `{results: []}` | ✅ |
| F-02 | Serial muito curto | `?q=AB` | `{error: "..."}` 422 | ✅ |
| F-03 | Rate limit | 21ª req/min | `{error: "..."}` 429 | ✅ |
| F-04 | Sem exposição de WhatsApp/CPF | qualquer serial | Campos privados ausentes na resposta | ✅ |

## 7. Faixa de Preço — `GET /api/preco-mercado`

| # | Caso | Input | Esperado | Status |
|---|---|---|---|---|
| G-01 | Params válidos sem dados | `?subcategoria=road&condicao=novo` | `{range: null}` | ✅ |
| G-02 | Params ausentes | sem params | `{range: null}` | ✅ |
| G-03 | Sem rate limit | qualquer | Sem limitação | ⚠️ BUG-006 |

## 8. Página /verificar

| # | Caso | Esperado | Status |
|---|---|---|---|
| H-01 | Carregamento da página | Renderiza sem erro | ✅ |
| H-02 | Busca de serial inexistente | Empty state com check verde | ✅ |
| H-03 | Múltiplos resultados | Banner âmbar de alerta | ✅ |
| H-04 | Link para denunciar | Link/botão visível | 🔴 BUG-007 |

## 9. Formulário /anunciar — Campo Serial

| # | Caso | Esperado | Status |
|---|---|---|---|
| I-01 | Spinner ao sair do campo | Estado "checking" aparece | ✅ |
| I-02 | Serial disponível | Check verde + mensagem | ✅ (porém BUG-005 pode nunca mostrar "taken") |
| I-03 | Serial duplicado | X vermelho + link ao anúncio | 🔴 BUG-005 |
| I-04 | Declaração de propriedade | Texto com Art. 180 CP | ✅ |

## 10. Admin Panel — Seriais Denunciados

| # | Caso | Esperado | Status |
|---|---|---|---|
| J-01 | Seção aparece no admin | Seção "Seriais denunciados" visível | ✅ |
| J-02 | Confirmar denúncia remove anúncio | Anúncio vai para rejected | ✅ (porém BUG-008) |
| J-03 | Descartar denúncia | Status = dismissed | ✅ |

## 11. /anuncios — Banners de Alerta

| # | Caso | Esperado | Status |
|---|---|---|---|
| K-01 | `?alerta=confirmado` | Banner verde visível | ✅ |
| K-02 | `?alerta=cancelado` | Banner cinza visível | ✅ |
| K-03 | `?alerta=invalido` | **Banner de erro visível** | 🔴 BUG-009 |

---

## Bugs Encontrados

### BUG-001
**Título:** Mensagem de erro genérica para body vazio em POST /api/alertas  
**Severidade:** P3  
**Passos:** `POST /api/alertas` com body `{}`  
**Esperado:** `{"error": "E-mail inválido"}`  
**Atual:** `{"error": "Invalid input: expected string, received undefined"}` (mensagem Zod interna em inglês)  
**Arquivo:** `app/api/alertas/route.ts:45`  
**Fix:** O schema Zod usa mensagem customizada no campo `email`, mas o `issues[0]` pega a primeira issue que pode ser do campo email sem a mensagem customizada quando o campo está ausente. Adicionar `.min(1, "E-mail obrigatório")` ao schema ou garantir que a mensagem customizada do `z.string().email()` seja exibida para campos ausentes.

---

### BUG-002
**Título:** Campos de texto do alerta (marca, estado, tamanho, condicao) sem limite de tamanho  
**Severidade:** P2  
**Passos:** `POST /api/alertas` com `marca` de 10.000 caracteres  
**Esperado:** Rejeição com erro 422  
**Atual:** Aceito e armazenado no DB (campo `text` ilimitado no Postgres)  
**Arquivo:** `app/api/alertas/route.ts:6-14`  
**Fix:** Adicionar `.max(100)` em `subcategoria`, `marca`, `estado`, `tamanho`, `condicao` no schema Zod.

---

### BUG-003 🔴 CRÍTICO
**Título:** `confirmAlert` retorna `true` para tokens inexistentes (falso positivo)  
**Severidade:** P0  
**Passos:** `GET /api/alertas/confirmar?token=qualquer-token-com-10-chars`  
**Esperado:** Redirect para `/anuncios?alerta=invalido`  
**Atual:** Redirect para `/anuncios?alerta=confirmado` — Supabase UPDATE sem rows afetadas não retorna erro  
**Arquivo:** `lib/search-alerts.ts:50-57`  
**Fix:** Usar `.select()` após o update para verificar se alguma row foi afetada:
```ts
const { data, error } = await supabaseAdmin
  .from("search_alerts")
  .update({ confirmed: true })
  .eq("confirmation_token", token)
  .eq("confirmed", false)
  .select("id");
return !error && (data?.length ?? 0) > 0;
```

---

### BUG-004
**Título:** `unsubscribeAlert` não verifica se o token existe antes de redirecionar para "cancelado"  
**Severidade:** P2  
**Passos:** `GET /api/alertas/cancelar?token=token-inexistente-longo`  
**Esperado:** Redirect para `invalido`  
**Atual:** Redirect para `cancelado` sempre (delete de 0 rows não retorna erro)  
**Arquivo:** `app/api/alertas/cancelar/route.ts`, `lib/search-alerts.ts:59-64`  
**Fix:** Verificar `data?.length` após o delete, ou fazer um SELECT antes do DELETE.

---

### BUG-005 🔴 CRÍTICO  
**Título:** `checkSerialAvailable` NUNCA detecta duplicatas — `select("id")` não inclui `serial_number`  
**Severidade:** P0  
**Passos:** Cadastrar anúncio com serial "ABC123". Tentar cadastrar outro anúncio com mesmo serial.  
**Esperado:** Segundo anúncio bloqueado, `{available: false}`  
**Atual:** `serial_number` é undefined em todos os rows (não foi incluído no SELECT), comparação nunca bate, sempre retorna `{available: true}` — duplicatas passam livremente  
**Arquivo:** `lib/serial-registry.ts:14`  
**Fix:**
```ts
.select("id, serial_number")
```

---

### BUG-006
**Título:** `/api/preco-mercado` sem rate limiting  
**Severidade:** P2  
**Passos:** Requisições ilimitadas ao endpoint  
**Esperado:** Rate limit para prevenir scraping de dados de preço  
**Atual:** Nenhum rate limit — dados de mercado podem ser scraped livremente  
**Arquivo:** `app/api/preco-mercado/route.ts`  
**Fix:** Adicionar in-memory rate limit (ex: 60 req/min/IP), igual ao padrão dos outros endpoints.

---

### BUG-007
**Título:** Página `/verificar` não tem link para reportar serial roubado  
**Severidade:** P1  
**Passos:** Acessar `/verificar`, ver resultado de um serial  
**Esperado:** Botão/link "Reportar como roubado" apontando para `POST /api/serial/denunciar`  
**Atual:** Nenhuma forma de o usuário reportar na própria página de verificação  
**Arquivo:** `app/verificar/page.tsx`  
**Fix:** Adicionar mini-form de denúncia abaixo dos resultados (ou link para formulário de contato com serial pré-preenchido).

---

### BUG-008
**Título:** `resolveSerialFlag` lê o flag DEPOIS de atualizá-lo (TOCTOU race condition)  
**Severidade:** P2  
**Passos:** Confirmar uma denúncia de serial  
**Esperado:** Listings removidos com base no `serial_norm` do flag  
**Atual:** A função faz UPDATE no flag e depois tenta SELECT do mesmo flag — se a consulta falhar ou o valor mudar, `serial_norm` pode ser null e nenhum anúncio é removido  
**Arquivo:** `lib/serial-registry.ts:97-102`  
**Fix:** Passar `serial_norm` como parâmetro para `resolveSerialFlag` em vez de relê-lo:
```ts
export async function resolveSerialFlag(id: string, resolution: "confirmed" | "dismissed", resolvedBy: string, serialNorm?: string)
```
Ou: buscar `serial_norm` ANTES de fazer o UPDATE.

---

### BUG-009
**Título:** `/anuncios` não exibe banner para `?alerta=invalido`  
**Severidade:** P1  
**Passos:** Acessar `/anuncios?alerta=invalido` (token inválido de confirmação)  
**Esperado:** Banner de erro "Link inválido ou expirado"  
**Atual:** Nenhum banner — usuário fica sem feedback  
**Arquivo:** `app/anuncios/page.tsx:208-220`  
**Fix:** Adicionar:
```tsx
{alertStatus === "invalido" && (
  <div className="mb-4 ...bg-red-50 border-red-200 text-red-700">
    Link inválido ou expirado. Se precisar, crie um novo alerta.
  </div>
)}
```

---

## Resumo

| Severidade | Total | IDs |
|---|---|---|
| P0 (Crítico) | 2 | BUG-003, BUG-005 |
| P1 (Alto) | 2 | BUG-007, BUG-009 |
| P2 (Médio) | 3 | BUG-002, BUG-004, BUG-006, BUG-008 |
| P3 (Baixo) | 1 | BUG-001 |

**Dois P0s devem ser corrigidos antes de qualquer deploy em produção.**
