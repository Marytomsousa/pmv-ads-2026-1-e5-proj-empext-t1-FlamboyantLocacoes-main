import uuid
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.reserva import (
    ReservaCreate,
    ReservaResponse,
    ReservaStatusUpdate,
    ReservaOwnerResponse,
    ReservaClienteResponse,
)
from app.services.reserva_service import ReservaService
from app.repositories.reserva_repository import ReservaRepository
from app.repositories.chacara_repository import ChacaraRepository
from app.api.deps import get_current_user, require_admin
from app.models.usuario import Usuario
from typing import Literal

router = APIRouter(prefix="/reservas", tags=["reservas"])


@router.get("/", response_model=list[ReservaClienteResponse])
async def listar_minhas(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    service = ReservaService(db)
    return await service.listar_por_usuario(current_user.id)


@router.get("/owner", response_model=list[ReservaOwnerResponse])
async def listar_owner(
    filter: Literal["this_month", "future"] = Query("this_month"),
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    chacara_repo = ChacaraRepository(db)
    chacaras = await chacara_repo.get_by_owner(current_user.id)
    chacara_ids = [c.id for c in chacaras]

    reserva_repo = ReservaRepository(db)
    return await reserva_repo.get_by_chacara_ids_filtered(chacara_ids, filter)


@router.post("/", response_model=ReservaResponse, status_code=201)
async def criar(
    payload: ReservaCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    service = ReservaService(db)
    return await service.criar(payload, usuario_id=current_user.id)


@router.patch("/{reserva_id}/cancelar", response_model=ReservaResponse)
async def cancelar(
    reserva_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    service = ReservaService(db)
    return await service.cancelar(reserva_id, usuario_id=current_user.id)


@router.patch("/{reserva_id}/status", response_model=ReservaResponse)
async def atualizar_status(
    reserva_id: uuid.UUID,
    payload: ReservaStatusUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ReservaRepository(db)
    reserva = await repo.get_or_404(reserva_id)
    reserva.status = payload.status
    return await repo.save(reserva)


@router.delete("/{reserva_id}", status_code=204)
async def deletar_reserva(
    reserva_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    service = ReservaService(db)
    await service.deletar(reserva_id, usuario_id=current_user.id)
    return None
