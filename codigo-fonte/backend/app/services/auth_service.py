import secrets
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.schemas.auth import CadastroRequest, LoginRequest, TokenResponse, ForgotPasswordRequest, ResetPasswordRequest, UserInToken
from app.models.usuario import Usuario
from app.models.token_reset import PasswordResetToken
from app.repositories.usuario_repository import UsuarioRepository
from app.core.security import hash_senha, verificar_senha, criar_access_token, criar_refresh_token, decodificar_token
from app.core.exceptions import CredenciaisInvalidas, EmailJaCadastrado, CPFJaCadastrado, TokenInvalido
from app.services.email_service import EmailService
from app.config import settings


class AuthService:
    def __init__(self, db: AsyncSession):
        self.repo = UsuarioRepository(db)
        self.db = db
        self.email_svc = EmailService()

    async def cadastrar(self, payload: CadastroRequest) -> Usuario:
        if await self.repo.get_by_email(payload.email):
            raise EmailJaCadastrado()
        if await self.repo.get_by_cpf(payload.cpf):
            raise CPFJaCadastrado()

        usuario = Usuario(
            nome=payload.nome,
            email=payload.email,
            cpf=payload.cpf,
            telefone=payload.telefone,
            senha_hash=hash_senha(payload.senha),
            perfil=payload.perfil,
        )
        return await self.repo.save(usuario)

    def _build_token_response(self, usuario: Usuario) -> TokenResponse:
        return TokenResponse(
            access_token=criar_access_token(str(usuario.id)),
            refresh_token=criar_refresh_token(str(usuario.id)),
            user=UserInToken.model_validate(usuario),
        )

    async def login(self, payload: LoginRequest) -> TokenResponse:
        usuario = await self.repo.get_by_email(payload.email)
        if not usuario or not verificar_senha(payload.senha, usuario.senha_hash):
            raise CredenciaisInvalidas()
        if not usuario.ativo:
            raise CredenciaisInvalidas()
        return self._build_token_response(usuario)

    async def refresh(self, refresh_token: str) -> TokenResponse:
        payload = decodificar_token(refresh_token)
        if not payload or payload.get("type") != "refresh":
            raise TokenInvalido()

        usuario = await self.repo.get_by_id(payload["sub"])
        if not usuario or not usuario.ativo:
            raise TokenInvalido()
        return self._build_token_response(usuario)

    async def forgot_password(self, payload: ForgotPasswordRequest) -> None:
        usuario = await self.repo.get_by_email(payload.email)
        if not usuario:
            return

        raw_token = secrets.token_urlsafe(48)
        expires = datetime.now(timezone.utc) + timedelta(hours=settings.RESET_TOKEN_EXPIRE_HOURS)

        reset_token = PasswordResetToken(
            user_id=usuario.id,
            token=raw_token,
            expires_at=expires,
            created_at=datetime.now(timezone.utc),
        )
        self.db.add(reset_token)
        await self.db.commit()

        reset_link = f"{settings.FRONTEND_URL}/reset-password?token={raw_token}"
        await self.email_svc.send_recuperacao_senha(usuario.email, reset_link)

    async def reset_password(self, payload: ResetPasswordRequest) -> None:
        result = await self.db.execute(
            select(PasswordResetToken).where(
                PasswordResetToken.token == payload.token,
                PasswordResetToken.used.is_(False),
            )
        )
        reset_token = result.scalar_one_or_none()

        if not reset_token:
            raise TokenInvalido()

        now = datetime.now(timezone.utc)
        if reset_token.expires_at.replace(tzinfo=timezone.utc) < now:
            raise TokenInvalido()

        usuario = await self.repo.get_by_id(reset_token.user_id)
        if not usuario:
            raise TokenInvalido()

        usuario.senha_hash = hash_senha(payload.nova_senha)
        reset_token.used = True
        self.db.add(usuario)
        self.db.add(reset_token)
        await self.db.commit()
