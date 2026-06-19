import itertools
import uuid
from datetime import date
from typing import List
from sqlalchemy import and_, extract, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload
from app.models.chacara import Chacara
from app.models.reserva import Reserva
from app.repositories.base_repository import BaseRepository
from app.core.exceptions import NaoEncontrado
from app.schemas.reserva import (
    ReservaAdminResponse,
    ReservaClienteResponse,
    ReservaOwnerResponse,
    MonthGroupResponse,
)

PT_MONTHS = {
    1: "Janeiro", 2: "Fevereiro", 3: "Março", 4: "Abril",
    5: "Maio", 6: "Junho", 7: "Julho", 8: "Agosto",
    9: "Setembro", 10: "Outubro", 11: "Novembro", 12: "Dezembro",
}


class ReservaRepository(BaseRepository[Reserva]):
    def __init__(self, db: AsyncSession):
        super().__init__(Reserva, db)

    async def get_or_404(self, id: uuid.UUID) -> Reserva:
        reserva = await self.get_by_id(id)
        if not reserva:
            raise NaoEncontrado("Reserva")
        return reserva

    async def get_with_chacara_or_404(self, id: uuid.UUID) -> Reserva:
        result = await self.db.execute(
            select(Reserva)
            .options(joinedload(Reserva.chacara))
            .where(Reserva.id == id)
        )
        reserva = result.scalar_one_or_none()
        if not reserva:
            raise NaoEncontrado("Reserva")
        return reserva

    async def get_with_pagamentos_or_404(self, id: uuid.UUID) -> Reserva:
        result = await self.db.execute(
            select(Reserva)
            .options(joinedload(Reserva.pagamentos))
            .where(Reserva.id == id)
        )
        reserva = result.scalar_one_or_none()
        if not reserva:
            raise NaoEncontrado("Reserva")
        return reserva

    async def get_by_usuario(self, usuario_id: uuid.UUID) -> List[Reserva]:
        result = await self.db.execute(
            select(Reserva).where(Reserva.usuario_id == usuario_id, Reserva.status != "cancelada")
        )
        return list(result.scalars().all())

    async def get_by_usuario_with_chacara(self, usuario_id: uuid.UUID) -> List[Reserva]:
        result = await self.db.execute(
            select(Reserva).options(joinedload(Reserva.chacara)).where(Reserva.usuario_id == usuario_id, Reserva.status != "cancelada")
        )
        reservas = list(result.unique().scalars().all())

        return reservas

    async def get_indisponibilidades_by_chacara(self, chacara_id: uuid.UUID) -> List[Reserva]:
        result = await self.db.execute(
            select(Reserva).where(
                Reserva.chacara_id == chacara_id,
                Reserva.status.not_in(["cancelada"]),
                Reserva.data_fim >= date.today(),
            ).order_by(Reserva.data_inicio)
        )
        return list(result.scalars().all())

    async def get_by_usuario_enriched(
        self, usuario_id: uuid.UUID
    ) -> list[ReservaClienteResponse]:
        result = await self.db.execute(
            select(Reserva)
            .options(joinedload(Reserva.chacara).joinedload(Chacara.owner))
            .where(Reserva.usuario_id == usuario_id)
            .order_by(Reserva.data_inicio.desc(), Reserva.created_at.desc())
        )
        reservas = list(result.unique().scalars().all())

        return [
            ReservaClienteResponse(
                id=r.id,
                usuario_id=r.usuario_id,
                chacara_id=r.chacara_id,
                data_inicio=r.data_inicio,
                data_fim=r.data_fim,
                status=r.status,
                valor_total=r.valor_total,
                num_hospedes=r.num_hospedes,
                observacoes=r.observacoes,
                created_at=r.created_at,
                chacara_nome=r.chacara.nome if r.chacara else str(r.chacara_id),
                chacara_image_url=r.chacara.image_url if r.chacara else None,
                chacara_owner_nome=(
                    r.chacara.owner.nome if r.chacara and r.chacara.owner else None
                ),
                chacara_owner_telefone=(
                    r.chacara.owner.telefone if r.chacara and r.chacara.owner else None
                ),
            )
            for r in reservas
        ]

    async def get_by_chacara_ids_filtered(
        self, chacara_ids: List[uuid.UUID], filter: str
    ) -> List[ReservaOwnerResponse]:
        if not chacara_ids:
            return []

        hoje = date.today()
        query = (
            select(Reserva)
            .options(joinedload(Reserva.usuario), joinedload(Reserva.chacara))
            .where(
                Reserva.chacara_id.in_(chacara_ids),
                Reserva.status != "cancelada",
            )
        )

        if filter == "this_month":
            query = query.where(
                extract("month", Reserva.data_inicio) == hoje.month,
                extract("year", Reserva.data_inicio) == hoje.year,
            )
        else:
            query = query.where(Reserva.data_inicio > hoje)

        result = await self.db.execute(query.order_by(Reserva.data_inicio))
        reservas = list(result.unique().scalars().all())

        return [
            ReservaOwnerResponse(
                id=r.id,
                chacara_id=r.chacara_id,
                chacara_nome=r.chacara.nome if r.chacara else str(r.chacara_id),
                data_inicio=r.data_inicio,
                data_fim=r.data_fim,
                status=r.status,
                valor_total=r.valor_total,
                num_hospedes=r.num_hospedes,
                guest_name=r.usuario.nome if r.usuario else "—",
                observacoes=r.observacoes,
                created_at=r.created_at,
            )
            for r in reservas
        ]

    async def get_all_grouped_by_month(self) -> list[MonthGroupResponse]:
        result = await self.db.execute(
            select(Reserva)
            .options(joinedload(Reserva.usuario), joinedload(Reserva.chacara))
            .order_by(Reserva.data_inicio)
        )
        reservas = list(result.unique().scalars().all())

        groups: list[MonthGroupResponse] = []
        for (year, month), items in itertools.groupby(
            reservas, key=lambda r: (r.data_inicio.year, r.data_inicio.month)
        ):
            bookings = [
                ReservaAdminResponse(
                    id=r.id,
                    usuario_id=r.usuario_id,
                    chacara_id=r.chacara_id,
                    chacara_nome=r.chacara.nome if r.chacara else str(r.chacara_id),
                    data_inicio=r.data_inicio,
                    data_fim=r.data_fim,
                    status=r.status,
                    valor_total=r.valor_total,
                    num_hospedes=r.num_hospedes,
                    guest_name=r.usuario.nome if r.usuario else "—",
                    observacoes=r.observacoes,
                    created_at=r.created_at,
                )
                for r in items
            ]
            groups.append(
                MonthGroupResponse(
                    month_key=f"{year}-{month:02d}",
                    month_name=PT_MONTHS.get(month, str(month)),
                    month_number=month,
                    bookings=bookings,
                )
            )

        return sorted(groups, key=lambda g: g.month_key)

    async def existe_conflito(
        self,
        chacara_id: uuid.UUID,
        data_inicio: date,
        data_fim: date,
        excluir_id: uuid.UUID | None = None,
    ) -> bool:
        query = select(Reserva).where(
            and_(
                Reserva.chacara_id == chacara_id,
                Reserva.status.not_in(["cancelada"]),
                or_(
                    and_(Reserva.data_inicio <= data_inicio, Reserva.data_fim > data_inicio),
                    and_(Reserva.data_inicio < data_fim, Reserva.data_fim >= data_fim),
                    and_(Reserva.data_inicio >= data_inicio, Reserva.data_fim <= data_fim),
                ),
            )
        )
        if excluir_id:
            query = query.where(Reserva.id != excluir_id)
        result = await self.db.execute(query)
        return result.scalar_one_or_none() is not None
