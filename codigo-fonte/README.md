# Código-Fonte — Locações Flamboyant

Esta pasta contém o código-fonte da aplicação, organizado em dois módulos:

| Pasta | Descrição | Stack |
|-------|-----------|-------|
| [`backend/`](backend/) | API REST | FastAPI · PostgreSQL · SQLAlchemy/Alembic · Poetry |
| [`frontend/`](frontend/) | Aplicação web (SPA) | React · Vite · npm |

## Instruções de utilização

### Opção 1 — Docker Compose (recomendado)

A partir da **raiz do repositório**:

```bash
# Ambiente de desenvolvimento (hot-reload em backend e frontend)
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend (API): http://localhost:8000/api/v1
- Documentação interativa da API (Swagger): http://localhost:8000/docs

### Opção 2 — Execução local (sem Docker)

**Backend** (Python 3.11 + Poetry):

```bash
cd codigo-fonte/backend
poetry install --with dev
poetry run alembic upgrade head        # aplica as migrações
poetry run uvicorn app.main:app --reload
```

**Frontend** (Node 20 + npm):

```bash
cd codigo-fonte/frontend
npm install
npm run dev
```

> As variáveis de ambiente são configuradas via arquivos `.env` (veja os `.env.example` na raiz e em cada módulo). Nunca versione `.env` reais.

## Implantação

A implantação usa imagens Docker de produção, orquestradas por `docker-compose.prod.yml` (na raiz):

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

- O **backend** sobe com Uvicorn (2 workers) e aplica as migrações Alembic no start.
- O **frontend** é servido por Nginx (build estático do Vite), que também faz proxy de `/api` para o backend.
- O pipeline de **CI/CD** (`.github/workflows/ci-cd.yml`) executa lint, testes, build, smoke test E2E via Compose e publica as imagens no GitHub Container Registry (GHCR) a cada push na `main`.

## Histórico de versões

### [0.1.0]
#### Adicionado
- Estrutura inicial backend (FastAPI) + frontend (React/Vite).
- Autenticação (cadastro/login com cookies httpOnly), gestão de chácaras, reservas e agendamentos.
- Pipeline de CI/CD com testes automatizados e publicação de imagens no GHCR.
- Documentação de Segurança e Compliance.
