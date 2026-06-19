# Relatório de Testes da API — Locações Flamboyant

## Sumário

- **Data da execução**: 2026-05-04 17:40:19 UTC
- **Ambiente**: Flamboyant Local (`http://localhost:8000`)
- **Backend**: FastAPI rodando em Docker (`postgres` + `backend`)
- **Ferramenta**: Newman (Postman CLI)
- **Total de requests**: 32
- **Total de asserções**: 33
- **Asserções OK**: 32
- **Asserções falhadas**: 1
- **Duração total**: 4.42s

### Resumo por seção

| Seção | Requests | Asserções | OK | Falhas |
|---|---:|---:|---:|---:|
| 00 - Health | 1 | 2 | 2 | 0 |
| 01 - Auth | 10 | 9 | 9 | 0 |
| 02 - Usuários | 2 | 3 | 3 | 0 |
| 03 - Chácaras | 4 | 4 | 4 | 0 |
| 04 - Reservas (cliente) | 4 | 7 | 7 | 0 |
| 05 - Reservas (owner) | 4 | 4 | 4 | 0 |
| 06 - Dashboard | 3 | 2 | 1 | 1 |
| 07 - Admin | 4 | 2 | 2 | 0 |

## Resultados por endpoint

### 00 - Health

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| GET /health | GET | `/health` | 200 | 200 OK | ✅ status 200<br>✅ payload ok |

### 01 - Auth

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| POST Cadastro Cliente | POST | `/api/v1/auth/cadastro` | 201 | 201 Created | ✅ status 201 |
| POST Cadastro Owner | POST | `/api/v1/auth/cadastro` | 201 | 201 Created | ✅ status 201 |
| POST Login | POST | `/api/v1/auth/login` | 200 | 200 OK | ✅ status 200 |
| POST Login (senha errada) | POST | `/api/v1/auth/login` | 401 | 401 Unauthorized | ✅ status 401 |
| GET Me | GET | `/api/v1/auth/me` | 200 | 200 OK | ✅ status 200 |
| GET Me (sem token) | GET | `/api/v1/auth/me` | 401 | 403 Forbidden | ✅ status 401 ou 403 |
| POST Refresh | POST | `/api/v1/auth/refresh` | 200 | 200 OK | ✅ status 200 |
| POST Logout | POST | `/api/v1/auth/logout` | 204 | 204 No Content | ✅ status 204 |
| POST Forgot Password | POST | `/api/v1/auth/forgot-password` | 202 | 202 Accepted | ✅ status 202 |
| POST Reset Password | POST | `/api/v1/auth/reset-password` | *sem assert de status* | 401 Unauthorized | *sem asserções declaradas* |

### 02 - Usuários

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| GET /usuarios/me | GET | `/api/v1/usuarios/me` | 200 | 200 OK | ✅ status 200 |
| PUT /usuarios/me | PUT | `/api/v1/usuarios/me` | 200 | 200 OK | ✅ status 200<br>✅ nome atualizado |

### 03 - Chácaras

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| GET /chacaras/ (lista pública) | GET | `/api/v1/chacaras/` | 200 | 200 OK | ✅ status 200<br>✅ é array |
| GET /chacaras/{id} | GET | `/api/v1/chacaras/` | 200 | 200 OK | ✅ status 200 |
| GET /chacaras/my-properties | GET | `/api/v1/chacaras/my-properties` | *sem assert de status* | 200 OK | *sem asserções declaradas* |
| POST /chacaras/ (owner cria) | POST | `/api/v1/chacaras/` | 201 | 201 Created | ✅ status 201 |

### 04 - Reservas (cliente)

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| GET /reservas/ (minhas) | GET | `/api/v1/reservas/` | 200 | 200 OK | ✅ status 200<br>✅ é array |
| POST /reservas/ | POST | `/api/v1/reservas/` | 201 | 201 Created | ✅ status 201<br>✅ status pendente |
| POST /reservas/ (data inválida) | POST | `/api/v1/reservas/` | 422 | 422 Unprocessable Entity | ✅ status 422 |
| PATCH /reservas/{id}/cancelar | PATCH | `/api/v1/reservas/5148f18b-87ed-4394-ade3-e47baf2fe33c/cancelar` | 200 | 200 OK | ✅ status 200<br>✅ cancelada |

### 05 - Reservas (owner)

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| GET /reservas/owner?filter=this_month | GET | `/api/v1/reservas/owner?filter=this_month` | 200 | 200 OK | ✅ status 200 |
| GET /reservas/owner?filter=future | GET | `/api/v1/reservas/owner?filter=future` | *sem assert de status* | 200 OK | *sem asserções declaradas* |
| PATCH /reservas/{id}/status (confirmar) | PATCH | `/api/v1/reservas/5148f18b-87ed-4394-ade3-e47baf2fe33c/status` | 200 | 200 OK | ✅ status 200<br>✅ confirmada |
| PATCH /reservas/{id}/status (status inválido) | PATCH | `/api/v1/reservas/5148f18b-87ed-4394-ade3-e47baf2fe33c/status` | 422 | 422 Unprocessable Entity | ✅ status 422 |

### 06 - Dashboard

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| GET /owner/dashboard | GET | `/api/v1/owner/dashboard` | 200 | 200 OK | ✅ status 200 |
| GET /customer/dashboard | GET | `/api/v1/customer/dashboard` | 200 | 403 Forbidden | ❌ status 200 |
| GET /dashboard/summary | GET | `/api/v1/dashboard/summary` | *sem assert de status* | 200 OK | *sem asserções declaradas* |

### 07 - Admin

| Request | Método | Endpoint | Esperado | Obtido | Asserções |
|---|---|---|---|---|---|
| GET /admin/usuarios | GET | `/api/v1/admin/usuarios` | *sem assert de status* | 403 Forbidden | *sem asserções declaradas* |
| GET /admin/reservas | GET | `/api/v1/admin/reservas` | *sem assert de status* | 403 Forbidden | *sem asserções declaradas* |
| GET /admin/agendamentos | GET | `/api/v1/admin/agendamentos` | 200 | 200 OK | ✅ status 200 |
| POST /admin/seed | POST | `/api/v1/admin/seed` | 200 | 200 OK | ✅ status 200 |

## Falhas detalhadas

### Falha 1. 06 - Dashboard → GET /customer/dashboard

- **Onde**: `assertion:0 in test-script`
- **Asserção / teste**: `status 200`
- **Tipo**: AssertionError
- **Mensagem**: expected response to have status code 200 but got 403

### Falha 2. 06 - Dashboard → GET /customer/dashboard

- **Onde**: `test-script:4:25`
- **Asserção / teste**: `(test-script)`
- **Tipo**: AssertionError
- **Mensagem**: expected { detail: 'Acesso não autorizado' } to have property 'upcoming_bookings'

## Notas

### Correção aplicada antes da execução

Bug em [backend/app/models/usuario.py:21](../backend/app/models/usuario.py#L21):
o campo `deleted_at` estava tipado como `Mapped[Optional[str]]`, fazendo o
SQLAlchemy inferir `VARCHAR`, mas a migration cria a coluna como
`DateTime(timezone=True)`. Toda inserção em `usuarios` falhava com `500`.

Correção:

```python
# antes
deleted_at: Mapped[Optional[str]] = mapped_column(nullable=True, default=None)

# depois
deleted_at: Mapped[Optional[datetime]] = mapped_column(
    DateTime(timezone=True), nullable=True, default=None
)
```

### Falha conhecida que NÃO é bug do backend

`GET /customer/dashboard` retorna `403 Forbidden` porque a coleção executa
`Cadastro Cliente → Cadastro Owner → Login`, e o `Login` usa o e-mail do owner
(último cadastrado). Quando depois bate em `/customer/dashboard`, o
`require_customer` rejeita corretamente o owner. **Defeito da ordem de
passos na coleção**, não do código. Aliás, esta falha *confirma* que a
proteção por role está funcionando.

### Como reproduzir esta execução

```powershell
# 1. Limpar volume e subir backend
docker compose down -v
docker compose up -d postgres backend

# 2. Aguardar /health
Invoke-WebRequest http://localhost:8000/health

# 3. Rodar a coleção via Newman
cd postman
newman run FlamboyantLocacoes.postman_collection.json `
  -e FlamboyantLocacoes.postman_environment.json `
  --reporters "cli,json" `
  --reporter-json-export newman-results.json

# 4. Regenerar este relatório
node generate_report.mjs
```
