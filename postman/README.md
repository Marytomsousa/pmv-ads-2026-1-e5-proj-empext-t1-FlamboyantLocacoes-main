# Postman — FlamboyantLocacoes

Collection e environment para testar manualmente todos os endpoints da API
(FastAPI + JWT). O `accessToken` é capturado automaticamente após o `/login`
via test script.

## Importar

1. Subir o stack:
   ```bash
   docker compose up -d --build
   curl http://localhost:8000/health
   ```
2. Postman → **Import** → arrastar os dois arquivos:
   - `FlamboyantLocacoes.postman_collection.json`
   - `FlamboyantLocacoes.postman_environment.json`
3. Selecionar o environment **Flamboyant Local** no canto superior direito.

## Variáveis do environment

| Variável        | Uso                                          |
|-----------------|----------------------------------------------|
| `baseUrl`       | `http://localhost:8000`                      |
| `apiPrefix`     | `/api/v1`                                    |
| `accessToken`   | preenchido automaticamente após `POST Login` |
| `refreshToken`  | preenchido automaticamente após `POST Login` |
| `userId`        | preenchido após cadastro/login               |
| `userEmail`     | preenchido após cadastro/login               |
| `chacaraId`     | preenchido após `GET /chacaras/` ou `POST /chacaras/` |
| `reservaId`     | preenchido após `POST /reservas/`            |

## Estrutura

```
Flamboyant Locações/
  00 - Health
  01 - Auth        (cadastro, login, refresh, me, logout, forgot/reset)
  02 - Usuários    (GET/PUT /usuarios/me)
  03 - Chácaras    (lista, detalhe, my-properties, criar)
  04 - Reservas (cliente)
  05 - Reservas (owner)
  06 - Dashboard   (owner, customer, summary)
  07 - Admin       (usuarios, reservas, agendamentos, seed)
```

A collection está configurada com `Bearer {{accessToken}}` herdado por todas
as requisições. Endpoints públicos (`/login`, `/cadastro`, `/health`,
`GET /chacaras/`) sobrescrevem com `No Auth`.

## Fluxos sugeridos

### A — Jornada cliente
1. `01 - Auth → POST Cadastro Cliente`
2. `01 - Auth → POST Login`
3. `03 - Chácaras → GET /chacaras/` (grava `chacaraId`)
4. `04 - Reservas (cliente) → POST /reservas/`
5. `04 - Reservas (cliente) → GET /reservas/`
6. `04 - Reservas (cliente) → PATCH /reservas/{id}/cancelar`
7. `06 - Dashboard → GET /customer/dashboard`

### B — Jornada owner
1. `01 - Auth → POST Cadastro Owner`
2. `01 - Auth → POST Login`
3. `03 - Chácaras → POST /chacaras/`
4. `07 - Admin → POST /admin/seed`
5. `05 - Reservas (owner) → GET /reservas/owner?filter=this_month`
6. `05 - Reservas (owner) → PATCH /reservas/{id}/status`
7. `06 - Dashboard → GET /owner/dashboard`

### C — Validações negativas
Já presentes na collection:
- `01 - Auth → POST Login (senha errada)` → `401`
- `01 - Auth → GET Me (sem token)` → `401`/`403`
- `04 - Reservas (cliente) → POST /reservas/ (data inválida)` → `422`
- `05 - Reservas (owner) → PATCH /reservas/{id}/status (status inválido)` → `422`

## Rodar tudo via Collection Runner

Postman → clicar na collection → **Run** → escolher environment
`Flamboyant Local` → **Run Flamboyant Locações**.

A ordem padrão funciona porque cada request grava as variáveis necessárias
para a próxima.

## Newman (CLI / CI)

```bash
npm i -g newman
newman run FlamboyantLocacoes.postman_collection.json \
  -e FlamboyantLocacoes.postman_environment.json \
  --reporters cli,json --reporter-json-export newman-results.json

# Gera RESULTADOS_TESTES.md a partir do JSON acima:
node generate_report.mjs
```

## Atualizando a collection

Após editar requests no Postman:

1. Collection → `...` → **Export** → v2.1 → substituir
   `FlamboyantLocacoes.postman_collection.json`.
2. Antes de commitar, abrir o JSON do environment e garantir que
   `accessToken`, `refreshToken`, `userId`, etc. estão **vazios** —
   tokens reais não devem ir para o git.
