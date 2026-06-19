from datetime import timedelta
from decimal import Decimal
import uuid

from sqlalchemy.ext.asyncio import AsyncSession
from app.schemas.reserva import ReservaCreate
from app.models.reserva import Reserva
from app.repositories.reserva_repository import ReservaRepository
from app.repositories.chacara_repository import ChacaraRepository
from app.core.exceptions import ConflitoReserva, NaoEncontrado, NaoAutorizado

TAXA_LIMPEZA_PADRAO = Decimal("250.00")
TAXA_HOSPEDE_EXCEDENTE_POR_DIA = Decimal("50.00")


class ReservaService:
    def __init__(self, db: AsyncSession):
        self.reserva_repo = ReservaRepository(db)
        self.chacara_repo = ChacaraRepository(db)

    async def criar(self, payload: ReservaCreate, usuario_id: uuid.UUID) -> Reserva:
        chacara = await self.chacara_repo.get_or_404(payload.chacara_id)

        conflito = await self.reserva_repo.existe_conflito(
            chacara_id=payload.chacara_id,
            data_inicio=payload.data_inicio,
            data_fim=payload.data_fim,
        )
        if conflito:
            raise ConflitoReserva()

        dias = (payload.data_fim - payload.data_inicio).days
        valor_total = Decimal("0.00")
        data_atual = payload.data_inicio

        while data_atual < payload.data_fim:
            is_sex_dom = data_atual.weekday() in (4, 5, 6)
            if is_sex_dom and chacara.preco_sex_dom is not None:
                valor_total += chacara.preco_sex_dom
            elif not is_sex_dom and chacara.preco_seg_qui is not None:
                valor_total += chacara.preco_seg_qui
            else:
                valor_total += chacara.preco_diaria
            data_atual += timedelta(days=1)

        capacidade = chacara.capacidade or 0
        hospedes = payload.num_hospedes or 0
        hospedes_excedentes = max(hospedes - capacidade, 0) if capacidade > 0 else 0
        valor_total += Decimal(hospedes_excedentes * dias) * TAXA_HOSPEDE_EXCEDENTE_POR_DIA
        valor_total += chacara.taxa_limpeza if chacara.taxa_limpeza is not None else TAXA_LIMPEZA_PADRAO

        reserva = Reserva(
            usuario_id=usuario_id,
            chacara_id=payload.chacara_id,
            data_inicio=payload.data_inicio,
            data_fim=payload.data_fim,
            valor_total=valor_total,
            num_hospedes=payload.num_hospedes,
            observacoes=payload.observacoes,
        )
        return await self.reserva_repo.save(reserva)

    async def listar_por_usuario(self, usuario_id: uuid.UUID) -> list:
        return await self.reserva_repo.get_by_usuario_enriched(usuario_id)

    async def cancelar(self, reserva_id: uuid.UUID, usuario_id: uuid.UUID) -> Reserva:
        reserva = await self.reserva_repo.get_or_404(reserva_id)

        if reserva.usuario_id != usuario_id:
            raise NaoAutorizado()
        if reserva.status not in ("pendente", "confirmada"):
            raise NaoEncontrado("Reserva cancelável")

        reserva.status = "cancelada"
        return await self.reserva_repo.save(reserva)

    async def deletar(self, reserva_id: uuid.UUID, usuario_id: uuid.UUID) -> None:
        reserva = await self.reserva_repo.get_with_pagamentos_or_404(reserva_id)

        # somente o dono da reserva ou admin (checado na rota) pode deletar
        if reserva.usuario_id != usuario_id:
            raise NaoAutorizado()

        # não permitir deletar se existirem pagamentos vinculados
        if getattr(reserva, 'pagamentos', None) and len(reserva.pagamentos) > 0:
            raise NaoEncontrado("Reserva com pagamentos, não pode ser deletada")

        await self.reserva_repo.delete(reserva)

    async def atualizar_status(
        self, reserva_id: uuid.UUID, novo_status: str, current_user
    ) -> Reserva:
        reserva = await self.reserva_repo.get_with_chacara_or_404(reserva_id)

        if current_user.perfil != "admin":
            if reserva.chacara is None or reserva.chacara.owner_id != current_user.id:
                raise NaoAutorizado()

        reserva.status = novo_status
        return await self.reserva_repo.save(reserva)
