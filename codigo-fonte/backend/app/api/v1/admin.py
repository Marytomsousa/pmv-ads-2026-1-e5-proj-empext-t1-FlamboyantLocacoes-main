import uuid
from datetime import date
from decimal import Decimal
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.usuario import UsuarioResponse, PerfilUpdateRequest
from app.schemas.reserva import ReservaResponse, MonthGroupResponse
from app.repositories.usuario_repository import UsuarioRepository
from app.repositories.reserva_repository import ReservaRepository
from app.api.deps import require_admin
from app.models.usuario import Usuario
from app.models.chacara import Chacara
from app.models.reserva import Reserva

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/usuarios", response_model=list[UsuarioResponse])
async def listar_usuarios(
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = UsuarioRepository(db)
    return await repo.get_all()


@router.patch("/usuarios/{usuario_id}/perfil", response_model=UsuarioResponse)
async def atualizar_perfil_usuario(
    usuario_id: uuid.UUID,
    payload: PerfilUpdateRequest,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = UsuarioRepository(db)
    usuario = await repo.get_or_404(usuario_id)
    usuario.perfil = payload.perfil
    return await repo.save(usuario)


@router.get("/reservas", response_model=list[ReservaResponse])
async def listar_reservas(
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ReservaRepository(db)
    return await repo.get_all()


@router.get("/agendamentos", response_model=list[MonthGroupResponse])
async def listar_agendamentos(
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ReservaRepository(db)
    return await repo.get_all_grouped_by_month()


@router.post("/seed")
async def seed_demo_data(
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    from passlib.context import CryptContext
    _pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

    result = await db.execute(
        select(Usuario).where(Usuario.email == "seed.lima@flamboyant.test")
    )
    seed_user = result.scalar_one_or_none()
    if not seed_user:
        seed_user = Usuario(
            nome="Família Lima",
            email="seed.lima@flamboyant.test",
            cpf="00000000001",
            senha_hash=_pwd.hash("seed1234"),
            perfil="cliente",
            ativo=True,
        )
        db.add(seed_user)
        await db.flush()

    result = await db.execute(
        select(Chacara).where(Chacara.nome == "Recanto Flamboyant")
    )
    seed_chacara = result.scalar_one_or_none()
    if not seed_chacara:
        seed_chacara = Chacara(
            nome="Recanto Flamboyant",
            descricao="Chácara para eventos e celebrações",
            capacidade=30,
            preco_diaria=Decimal("400.00"),
            ativo=True,
        )
        db.add(seed_chacara)
        await db.flush()

    seed_bookings = [
        Reserva(
            usuario_id=seed_user.id,
            chacara_id=seed_chacara.id,
            data_inicio=date(2026, 4, 5),
            data_fim=date(2026, 4, 7),
            status="aguardando_pagamento",
            valor_total=Decimal("800.00"),
            num_hospedes=22,
            observacoes="Aniversário da família",
        ),
        Reserva(
            usuario_id=seed_user.id,
            chacara_id=seed_chacara.id,
            data_inicio=date(2026, 4, 18),
            data_fim=date(2026, 4, 20),
            status="aprovado",
            valor_total=Decimal("600.00"),
            num_hospedes=15,
            observacoes=None,
        ),
        Reserva(
            usuario_id=seed_user.id,
            chacara_id=seed_chacara.id,
            data_inicio=date(2026, 9, 10),
            data_fim=date(2026, 9, 12),
            status="pendente",
            valor_total=Decimal("900.00"),
            num_hospedes=8,
            observacoes=None,
        ),
        Reserva(
            usuario_id=seed_user.id,
            chacara_id=seed_chacara.id,
            data_inicio=date(2026, 9, 25),
            data_fim=date(2026, 9, 27),
            status="aguardando_pagamento",
            valor_total=Decimal("750.00"),
            num_hospedes=12,
            observacoes="Formatura turma 2026",
        ),
    ]

    for booking in seed_bookings:
        db.add(booking)

    await db.commit()
    return {"seeded": len(seed_bookings)}
