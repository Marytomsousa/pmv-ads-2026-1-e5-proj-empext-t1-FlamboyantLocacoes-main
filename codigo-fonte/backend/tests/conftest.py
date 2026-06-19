import os
from decimal import Decimal

import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.pool import NullPool

from app.main import app
from app.core.middleware import LoggingMiddleware
from app.database import get_db
from app.models.base import Base

app.user_middleware = [m for m in app.user_middleware if m.cls is not LoggingMiddleware]
app.middleware_stack = app.build_middleware_stack()
from app.models import (  # noqa: F401
    avaliacao,
    chacara as _chacara_module,
    pagamento,
    reserva as _reserva_module,
    token_reset,
    usuario as _usuario_module,
)
from app.models.usuario import Usuario
from app.models.chacara import Chacara
from app.core.security import hash_senha


TEST_DATABASE_URL = os.getenv(
    "TEST_DATABASE_URL",
    "postgresql+asyncpg://postgres:postgres@localhost:5433/flamboyant_test",
)


@pytest_asyncio.fixture(scope="session", loop_scope="session")
async def engine():
    eng = create_async_engine(TEST_DATABASE_URL, poolclass=NullPool, future=True)
    async with eng.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    try:
        yield eng
    finally:
        async with eng.begin() as conn:
            await conn.run_sync(Base.metadata.drop_all)
        await eng.dispose()


@pytest_asyncio.fixture
async def db_session(engine):
    SessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
    tables = ", ".join(f'"{t.name}"' for t in reversed(Base.metadata.sorted_tables))

    async with SessionLocal() as session:
        await session.execute(text(f"TRUNCATE TABLE {tables} RESTART IDENTITY CASCADE"))
        await session.commit()
        yield session


@pytest_asyncio.fixture
async def client(db_session: AsyncSession):
    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()


async def _persist(db: AsyncSession, obj):
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj


@pytest_asyncio.fixture
async def cliente_user(db_session: AsyncSession) -> Usuario:
    user = Usuario(
        nome="Cliente Teste",
        email="cliente@teste.com",
        cpf="11122233344",
        telefone="11988887777",
        senha_hash=hash_senha("senha1234"),
        perfil="cliente",
        ativo=True,
    )
    return await _persist(db_session, user)


@pytest_asyncio.fixture
async def owner_user(db_session: AsyncSession) -> Usuario:
    user = Usuario(
        nome="Owner Teste",
        email="owner@teste.com",
        cpf="55566677788",
        telefone="11977776666",
        senha_hash=hash_senha("senha1234"),
        perfil="owner",
        ativo=True,
    )
    return await _persist(db_session, user)


@pytest_asyncio.fixture
async def admin_user(db_session: AsyncSession) -> Usuario:
    user = Usuario(
        nome="Admin Teste",
        email="admin@teste.com",
        cpf="99988877766",
        telefone="11966665555",
        senha_hash=hash_senha("senha1234"),
        perfil="admin",
        ativo=True,
    )
    return await _persist(db_session, user)


async def _login(client: AsyncClient, email: str, senha: str = "senha1234") -> dict:
    resp = await client.post("/api/v1/auth/login", json={"email": email, "senha": senha})
    assert resp.status_code == 200, resp.text
    data = resp.json()
    return {
        "token": data["access_token"],
        "refresh": data["refresh_token"],
        "user": data["user"],
        "headers": {"Authorization": f"Bearer {data['access_token']}"},
    }


@pytest_asyncio.fixture
async def cliente_auth(client: AsyncClient, cliente_user: Usuario) -> dict:
    return await _login(client, cliente_user.email)


@pytest_asyncio.fixture
async def owner_auth(client: AsyncClient, owner_user: Usuario) -> dict:
    return await _login(client, owner_user.email)


@pytest_asyncio.fixture
async def admin_auth(client: AsyncClient, admin_user: Usuario) -> dict:
    return await _login(client, admin_user.email)


@pytest_asyncio.fixture
async def chacara_owner(db_session: AsyncSession, owner_user: Usuario) -> Chacara:
    chacara = Chacara(
        nome="Chácara Bela Vista",
        descricao="Chácara para eventos",
        capacidade=40,
        preco_diaria=Decimal("500.00"),
        ativo=True,
        owner_id=owner_user.id,
    )
    return await _persist(db_session, chacara)
