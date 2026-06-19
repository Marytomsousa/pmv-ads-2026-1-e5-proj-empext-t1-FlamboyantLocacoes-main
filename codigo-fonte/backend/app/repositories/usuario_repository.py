import uuid
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.usuario import Usuario
from app.schemas.usuario import UsuarioUpdate
from app.repositories.base_repository import BaseRepository
from app.core.exceptions import NaoEncontrado


class UsuarioRepository(BaseRepository[Usuario]):
    def __init__(self, db: AsyncSession):
        super().__init__(Usuario, db)

    async def get_by_email(self, email: str) -> Optional[Usuario]:
        result = await self.db.execute(select(Usuario).where(Usuario.email == email))
        return result.scalar_one_or_none()

    async def get_by_cpf(self, cpf: str) -> Optional[Usuario]:
        result = await self.db.execute(select(Usuario).where(Usuario.cpf == cpf))
        return result.scalar_one_or_none()

    async def get_or_404(self, id: uuid.UUID) -> Usuario:
        usuario = await self.get_by_id(id)
        if not usuario:
            raise NaoEncontrado("Usuário")
        return usuario

    async def update(self, usuario: Usuario, payload: UsuarioUpdate) -> Usuario:
        for field, value in payload.model_dump(exclude_none=True).items():
            setattr(usuario, field, value)
        return await self.save(usuario)
