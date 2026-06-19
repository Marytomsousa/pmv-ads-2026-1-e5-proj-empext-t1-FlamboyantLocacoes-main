import os
import uuid
import shutil
from datetime import date
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.chacara import (
    ChacaraCreate,
    ChacaraFotoResponse,
    ChacaraResponse,
    ChacaraUpdate,
    DisponibilidadeUpdate,
)
from app.repositories.chacara_repository import ChacaraRepository
from app.repositories.reserva_repository import ReservaRepository
from app.api.deps import get_current_user, require_admin
from app.models.usuario import Usuario
from app.models.reserva import Reserva


class IndisponibilidadeResponse(BaseModel):
    data_inicio: date
    data_fim: date

router = APIRouter(prefix="/chacaras", tags=["chacaras"])

UPLOAD_DIR = "uploads/chacaras"
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.get("/", response_model=list[ChacaraResponse])
async def listar(db: AsyncSession = Depends(get_db)):
    repo = ChacaraRepository(db)
    return await repo.get_all_ativas()


@router.get("/my-properties", response_model=list[ChacaraResponse])
async def get_my_properties(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    repo = ChacaraRepository(db)
    return await repo.get_by_owner(current_user.id)


@router.get("/{chacara_id}", response_model=ChacaraResponse)
async def detalhe(chacara_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    repo = ChacaraRepository(db)
    return await repo.get_or_404(chacara_id)


@router.post("/", response_model=ChacaraResponse, status_code=201)
async def criar(
    payload: ChacaraCreate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_admin),
):
    repo = ChacaraRepository(db)
    if not payload.owner_id:
        payload = payload.model_copy(update={"owner_id": current_user.id})
    return await repo.create(payload)


@router.delete("/{chacara_id}", status_code=204)
async def deletar(
    chacara_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ChacaraRepository(db)
    await repo.get_or_404(chacara_id)

    result = await db.execute(
        select(func.count()).select_from(Reserva).where(Reserva.chacara_id == chacara_id)
    )
    if result.scalar_one() > 0:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Não é possível excluir uma chácara com reservas existentes.",
        )

    await repo.delete(chacara_id)


@router.put("/{chacara_id}", response_model=ChacaraResponse)
async def atualizar(
    chacara_id: uuid.UUID,
    payload: ChacaraUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ChacaraRepository(db)
    chacara = await repo.get_or_404(chacara_id)
    return await repo.update(chacara, payload)


# --- Fotos ---

@router.post("/{chacara_id}/fotos", response_model=ChacaraFotoResponse, status_code=201)
async def upload_foto(
    chacara_id: uuid.UUID,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    ext = (file.filename or "").rsplit(".", 1)[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Formato não suportado. Use JPG, PNG ou WEBP.")

    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="Arquivo excede o limite de 5 MB.")

    repo = ChacaraRepository(db)
    await repo.get_or_404(chacara_id)

    os.makedirs(UPLOAD_DIR, exist_ok=True)
    filename = f"{uuid.uuid4()}.{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    with open(file_path, "wb") as f:
        f.write(contents)

    url = f"/uploads/chacaras/{filename}"
    return await repo.add_foto(chacara_id, url)


@router.patch("/{chacara_id}/fotos/{foto_id}/capa", status_code=204)
async def definir_capa(
    chacara_id: uuid.UUID,
    foto_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ChacaraRepository(db)
    await repo.set_capa(chacara_id, foto_id)


@router.delete("/{chacara_id}/fotos/{foto_id}", status_code=204)
async def deletar_foto(
    chacara_id: uuid.UUID,
    foto_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ChacaraRepository(db)
    await repo.delete_foto(foto_id)


# --- Disponibilidade / Indisponibilidades ---

@router.get("/{chacara_id}/indisponibilidades", response_model=list[IndisponibilidadeResponse])
async def listar_indisponibilidades(chacara_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    repo = ReservaRepository(db)
    reservas = await repo.get_indisponibilidades_by_chacara(chacara_id)
    return [IndisponibilidadeResponse(data_inicio=r.data_inicio, data_fim=r.data_fim) for r in reservas]


@router.post("/{chacara_id}/disponibilidade", status_code=204)
async def atualizar_disponibilidade(
    chacara_id: uuid.UUID,
    payload: DisponibilidadeUpdate,
    db: AsyncSession = Depends(get_db),
    _: Usuario = Depends(require_admin),
):
    repo = ChacaraRepository(db)
    await repo.get_or_404(chacara_id)
    await repo.update_disponibilidade(chacara_id, payload.datas, payload.bloqueado)
