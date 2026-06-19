import uuid
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, EmailStr


class UsuarioResponse(BaseModel):
    id: uuid.UUID
    nome: str
    email: EmailStr
    cpf: str
    telefone: str | None
    perfil: str
    ativo: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UsuarioUpdate(BaseModel):
    nome: str | None = None
    telefone: str | None = None


class PerfilUpdateRequest(BaseModel):
    perfil: Literal["cliente", "owner", "admin"]
