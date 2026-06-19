import logging
import re

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.core.security import hash_senha
from app.models.usuario import Usuario
from app.repositories.usuario_repository import UsuarioRepository

logger = logging.getLogger(__name__)


async def ensure_initial_admin(db: AsyncSession) -> None:
    email = settings.INITIAL_ADMIN_EMAIL.strip()
    password = settings.INITIAL_ADMIN_PASSWORD
    cpf_raw = settings.INITIAL_ADMIN_CPF.strip()
    nome = settings.INITIAL_ADMIN_NOME.strip() or "Administrador"

    if not email or not password:
        logger.info("bootstrap admin: INITIAL_ADMIN_EMAIL/PASSWORD não definidos, pulando.")
        return

    if len(password) < 8:
        logger.error("bootstrap admin: INITIAL_ADMIN_PASSWORD deve ter no mínimo 8 caracteres.")
        return

    cpf = re.sub(r"\D", "", cpf_raw)
    if len(cpf) != 11:
        logger.error("bootstrap admin: INITIAL_ADMIN_CPF deve conter 11 dígitos.")
        return

    existing_admin = await db.execute(
        select(Usuario).where(Usuario.perfil == "admin").limit(1)
    )
    if existing_admin.scalar_one_or_none() is not None:
        logger.info("bootstrap admin: já existe um administrador, pulando.")
        return

    repo = UsuarioRepository(db)
    if await repo.get_by_email(email):
        logger.warning(
            "bootstrap admin: e-mail %s já está em uso por outro usuário; "
            "promova manualmente via PATCH /admin/usuarios/{id}/perfil.",
            email,
        )
        return
    if await repo.get_by_cpf(cpf):
        logger.warning(
            "bootstrap admin: CPF informado já está em uso por outro usuário; "
            "promova manualmente via PATCH /admin/usuarios/{id}/perfil."
        )
        return

    admin = Usuario(
        nome=nome,
        email=email,
        cpf=cpf,
        senha_hash=hash_senha(password),
        perfil="admin",
        ativo=True,
    )
    await repo.save(admin)
    logger.info("bootstrap admin: administrador inicial criado (%s).", email)
