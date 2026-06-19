from fastapi import APIRouter, Cookie, Depends, Response
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.auth import (
    CadastroRequest, LoginRequest, RefreshRequest, TokenResponse,
    ForgotPasswordRequest, ResetPasswordRequest,
)
from app.schemas.usuario import UsuarioResponse
from app.services.auth_service import AuthService
from app.api.deps import get_current_user
from app.core.cookies import REFRESH_COOKIE, set_auth_cookies, clear_auth_cookies
from app.core.exceptions import TokenInvalido
from app.models.usuario import Usuario

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/cadastro", response_model=UsuarioResponse, status_code=201)
async def cadastro(payload: CadastroRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    return await service.cadastrar(payload)


@router.post("/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    service = AuthService(db)
    tokens = await service.login(payload)
    set_auth_cookies(response, tokens.access_token, tokens.refresh_token)
    return tokens


@router.post("/logout", status_code=204)
async def logout(
    response: Response,
    _: Usuario = Depends(get_current_user),
):
    clear_auth_cookies(response)
    return None


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    response: Response,
    payload: RefreshRequest | None = None,
    cookie_refresh: str | None = Cookie(default=None, alias=REFRESH_COOKIE),
    db: AsyncSession = Depends(get_db),
):
    refresh_token = (payload.refresh_token if payload else None) or cookie_refresh
    if not refresh_token:
        raise TokenInvalido()
    service = AuthService(db)
    tokens = await service.refresh(refresh_token)
    set_auth_cookies(response, tokens.access_token, tokens.refresh_token)
    return tokens


@router.get("/me", response_model=UsuarioResponse)
async def me(current_user: Usuario = Depends(get_current_user)):
    return current_user


@router.post("/forgot-password", status_code=202)
async def forgot_password(payload: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    await service.forgot_password(payload)
    return {"message": "Se este e-mail estiver cadastrado, você receberá um link em breve."}


@router.post("/reset-password", status_code=200)
async def reset_password(payload: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    service = AuthService(db)
    await service.reset_password(payload)
    return {"message": "Senha redefinida com sucesso."}
