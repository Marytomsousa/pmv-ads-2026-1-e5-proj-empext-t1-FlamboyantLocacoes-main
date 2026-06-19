import uuid
from fastapi import Cookie, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.cookies import ACCESS_COOKIE
from app.core.security import decodificar_token
from app.core.exceptions import TokenInvalido, NaoAutorizado
from app.models.usuario import Usuario
from app.repositories.usuario_repository import UsuarioRepository

bearer = HTTPBearer(auto_error=False)


def _extract_token(
    credentials: HTTPAuthorizationCredentials | None,
    cookie_token: str | None,
) -> str | None:
    if credentials and credentials.credentials:
        return credentials.credentials
    return cookie_token


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    cookie_token: str | None = Cookie(default=None, alias=ACCESS_COOKIE),
    db: AsyncSession = Depends(get_db),
) -> Usuario:
    token = _extract_token(credentials, cookie_token)
    if not token:
        raise TokenInvalido()

    payload = decodificar_token(token)
    if not payload or payload.get("type") != "access":
        raise TokenInvalido()

    user_id = payload.get("sub")
    repo = UsuarioRepository(db)
    usuario = await repo.get_by_id(uuid.UUID(user_id))
    if not usuario or not usuario.ativo:
        raise TokenInvalido()
    return usuario


async def require_admin(current_user: Usuario = Depends(get_current_user)) -> Usuario:
    if current_user.perfil != "admin":
        raise NaoAutorizado()
    return current_user


async def require_customer(current_user: Usuario = Depends(get_current_user)) -> Usuario:
    if current_user.perfil not in ("cliente", "admin"):
        raise NaoAutorizado()
    return current_user
