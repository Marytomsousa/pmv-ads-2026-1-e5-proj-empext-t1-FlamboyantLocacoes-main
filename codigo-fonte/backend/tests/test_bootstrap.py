import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.core.bootstrap import ensure_initial_admin
from app.core.security import hash_senha, verificar_senha
from app.models.usuario import Usuario

pytestmark = pytest.mark.asyncio(loop_scope="session")


VALID_ENVS = {
    "INITIAL_ADMIN_EMAIL": "primeiro.admin@flamboyant.test",
    "INITIAL_ADMIN_PASSWORD": "trocar-em-producao-1234",
    "INITIAL_ADMIN_CPF": "98765432100",
    "INITIAL_ADMIN_NOME": "Admin Inicial",
}


def _set_envs(monkeypatch, **overrides):
    for key, value in {**VALID_ENVS, **overrides}.items():
        monkeypatch.setattr(settings, key, value)


async def _count_admins(db: AsyncSession) -> int:
    result = await db.execute(select(Usuario).where(Usuario.perfil == "admin"))
    return len(list(result.scalars().all()))


async def test_bootstrap_cria_admin_quando_envs_setadas_e_banco_vazio(
    db_session: AsyncSession, monkeypatch
):
    _set_envs(monkeypatch)

    await ensure_initial_admin(db_session)

    result = await db_session.execute(
        select(Usuario).where(Usuario.email == VALID_ENVS["INITIAL_ADMIN_EMAIL"])
    )
    admin = result.scalar_one()
    assert admin.perfil == "admin"
    assert admin.ativo is True
    assert admin.cpf == VALID_ENVS["INITIAL_ADMIN_CPF"]
    assert verificar_senha(VALID_ENVS["INITIAL_ADMIN_PASSWORD"], admin.senha_hash)


async def test_bootstrap_no_op_se_admin_existe(
    db_session: AsyncSession, admin_user: Usuario, monkeypatch
):
    _set_envs(monkeypatch)
    antes = await _count_admins(db_session)

    await ensure_initial_admin(db_session)

    depois = await _count_admins(db_session)
    assert depois == antes  # nenhum admin novo criado


async def test_bootstrap_no_op_se_envs_vazias(db_session: AsyncSession, monkeypatch):
    _set_envs(monkeypatch, INITIAL_ADMIN_EMAIL="", INITIAL_ADMIN_PASSWORD="")

    await ensure_initial_admin(db_session)

    assert await _count_admins(db_session) == 0


async def test_bootstrap_no_op_se_email_ja_em_uso(
    db_session: AsyncSession, monkeypatch
):
    cliente = Usuario(
        nome="Cliente Existente",
        email=VALID_ENVS["INITIAL_ADMIN_EMAIL"],
        cpf="11122233399",
        senha_hash=hash_senha("senha1234"),
        perfil="cliente",
        ativo=True,
    )
    db_session.add(cliente)
    await db_session.commit()

    _set_envs(monkeypatch)

    await ensure_initial_admin(db_session)

    assert await _count_admins(db_session) == 0
    await db_session.refresh(cliente)
    assert cliente.perfil == "cliente"  # não foi promovido silenciosamente


async def test_bootstrap_recusa_cpf_invalido(db_session: AsyncSession, monkeypatch):
    _set_envs(monkeypatch, INITIAL_ADMIN_CPF="123")

    await ensure_initial_admin(db_session)

    assert await _count_admins(db_session) == 0


async def test_bootstrap_recusa_senha_curta(db_session: AsyncSession, monkeypatch):
    _set_envs(monkeypatch, INITIAL_ADMIN_PASSWORD="abc")

    await ensure_initial_admin(db_session)

    assert await _count_admins(db_session) == 0
