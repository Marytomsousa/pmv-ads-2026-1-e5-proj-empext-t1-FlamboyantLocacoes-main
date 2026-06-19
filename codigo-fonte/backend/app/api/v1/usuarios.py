from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.usuario import UsuarioResponse, UsuarioUpdate
from app.api.deps import get_current_user
from app.models.usuario import Usuario
from app.repositories.usuario_repository import UsuarioRepository

router = APIRouter(prefix="/usuarios", tags=["usuarios"])


@router.get("/me", response_model=UsuarioResponse)
async def get_perfil(current_user: Usuario = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UsuarioResponse)
async def atualizar_perfil(
    payload: UsuarioUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    repo = UsuarioRepository(db)
    return await repo.update(current_user, payload)


@router.delete("/me", status_code=204)
async def excluir_perfil(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(get_current_user),
):
    """Marca o usuário como inativo (soft delete) para impedir login futuro."""
    repo = UsuarioRepository(db)
    current_user.ativo = False
    current_user.deleted_at = datetime.utcnow()
    await repo.save(current_user)
    return None
