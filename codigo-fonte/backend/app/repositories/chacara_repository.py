import uuid
from datetime import date
from typing import List
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.chacara import Chacara, ChacaraFoto, ChacaraDisponibilidade
from app.schemas.chacara import ChacaraCreate, ChacaraUpdate
from app.repositories.base_repository import BaseRepository
from app.core.exceptions import NaoEncontrado


class ChacaraRepository(BaseRepository[Chacara]):
    def __init__(self, db: AsyncSession):
        super().__init__(Chacara, db)

    def _query_with_relations(self):
        return select(Chacara).options(
            selectinload(Chacara.fotos),
            selectinload(Chacara.disponibilidades),
        )

    async def get_all_ativas(self) -> List[Chacara]:
        result = await self.db.execute(
            self._query_with_relations().where(Chacara.ativo.is_(True))
        )
        return list(result.scalars().all())

    async def get_by_owner(self, owner_id: uuid.UUID) -> List[Chacara]:
        result = await self.db.execute(
            self._query_with_relations()
            .where(Chacara.owner_id == owner_id)
            .order_by(Chacara.created_at)
        )
        return list(result.scalars().all())

    async def get_or_404(self, id: uuid.UUID) -> Chacara:
        result = await self.db.execute(
            self._query_with_relations().where(Chacara.id == id)
        )
        chacara = result.scalar_one_or_none()
        if not chacara:
            raise NaoEncontrado("Chácara")
        return chacara

    async def create(self, payload: ChacaraCreate) -> Chacara:
        chacara = Chacara(**payload.model_dump())
        await self.save(chacara)
        # Recarrega com relacionamentos para serialização correta da resposta
        return await self.get_or_404(chacara.id)

    async def update(self, chacara: Chacara, payload: ChacaraUpdate) -> Chacara:
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(chacara, field, value)
        await self.save(chacara)
        # Recarrega com relacionamentos para serialização correta da resposta
        return await self.get_or_404(chacara.id)

    async def delete(self, chacara_id: uuid.UUID) -> None:
        chacara = await self.get_or_404(chacara_id)
        await self.db.delete(chacara)
        await self.db.commit()

    # --- Fotos ---

    async def add_foto(self, chacara_id: uuid.UUID, url: str) -> ChacaraFoto:
        result = await self.db.execute(
            select(ChacaraFoto).where(ChacaraFoto.chacara_id == chacara_id)
        )
        total = len(result.scalars().all())
        is_capa = total == 0
        foto = ChacaraFoto(chacara_id=chacara_id, url=url, is_capa=is_capa, ordem=total)
        self.db.add(foto)
        await self.db.commit()
        await self.db.refresh(foto)
        return foto

    async def set_capa(self, chacara_id: uuid.UUID, foto_id: uuid.UUID) -> None:
        result = await self.db.execute(
            select(ChacaraFoto).where(ChacaraFoto.chacara_id == chacara_id)
        )
        for foto in result.scalars().all():
            foto.is_capa = foto.id == foto_id
        await self.db.commit()

    async def delete_foto(self, foto_id: uuid.UUID) -> None:
        result = await self.db.execute(
            select(ChacaraFoto).where(ChacaraFoto.id == foto_id)
        )
        foto = result.scalar_one_or_none()
        if foto:
            await self.db.delete(foto)
            await self.db.commit()

    # --- Disponibilidade ---

    async def update_disponibilidade(
        self, chacara_id: uuid.UUID, datas: List[date], bloqueado: bool
    ) -> None:
        for d in datas:
            result = await self.db.execute(
                select(ChacaraDisponibilidade).where(
                    and_(
                        ChacaraDisponibilidade.chacara_id == chacara_id,
                        ChacaraDisponibilidade.data == d,
                    )
                )
            )
            registro = result.scalar_one_or_none()
            if registro:
                registro.bloqueado = bloqueado
            else:
                self.db.add(
                    ChacaraDisponibilidade(
                        chacara_id=chacara_id, data=d, bloqueado=bloqueado
                    )
                )
        await self.db.commit()
