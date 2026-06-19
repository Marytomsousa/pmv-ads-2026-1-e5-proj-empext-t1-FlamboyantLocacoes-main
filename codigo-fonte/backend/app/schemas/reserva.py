import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, model_validator


class ReservaCreate(BaseModel):
    chacara_id: uuid.UUID
    data_inicio: date
    data_fim: date
    num_hospedes: int | None = None
    observacoes: str | None = None

    @model_validator(mode="after")
    def validar_datas(self) -> "ReservaCreate":
        if self.data_fim <= self.data_inicio:
            raise ValueError("data_fim deve ser posterior a data_inicio")
        return self


class ReservaResponse(BaseModel):
    id: uuid.UUID
    usuario_id: uuid.UUID
    chacara_id: uuid.UUID
    data_inicio: date
    data_fim: date
    status: str
    valor_total: Decimal
    num_hospedes: int | None
    observacoes: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class ReservaClienteResponse(ReservaResponse):
    """Booking response enriched for the customer scheduling page."""

    chacara_nome: str
    chacara_image_url: str | None = None
    chacara_owner_nome: str | None = None
    chacara_owner_telefone: str | None = None


class ReservaOwnerResponse(BaseModel):
    """Enriched booking response for the owner dashboard."""
    id: uuid.UUID
    chacara_id: uuid.UUID
    chacara_nome: str
    data_inicio: date
    data_fim: date
    status: str
    valor_total: Decimal
    num_hospedes: int | None
    guest_name: str
    observacoes: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class ReservaCustomerResponse(BaseModel):
    """Enriched booking response for the customer (includes property name)."""
    id: uuid.UUID
    usuario_id: uuid.UUID
    chacara_id: uuid.UUID
    chacara_nome: str | None
    data_inicio: date
    data_fim: date
    status: str
    valor_total: Decimal
    num_hospedes: int | None
    observacoes: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class ReservaAdminResponse(BaseModel):
    """Enriched booking response for the admin scheduling page."""
    id: uuid.UUID
    usuario_id: uuid.UUID
    chacara_id: uuid.UUID
    chacara_nome: str
    data_inicio: date
    data_fim: date
    status: str
    valor_total: Decimal
    num_hospedes: int | None
    guest_name: str
    observacoes: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class MonthGroupResponse(BaseModel):
    month_key: str
    month_name: str
    month_number: int
    bookings: list[ReservaAdminResponse]


class ReservaStatusUpdate(BaseModel):
    status: Literal[
        "pendente",
        "confirmada",
        "cancelada",
        "concluida",
        "aguardando_pagamento",
        "aprovado",
    ]
