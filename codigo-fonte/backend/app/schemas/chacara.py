import uuid
from datetime import date
from decimal import Decimal
from pydantic import BaseModel


class ChacaraFotoResponse(BaseModel):
    id: uuid.UUID
    url: str
    is_capa: bool
    ordem: int

    model_config = {"from_attributes": True}


class ChacaraDisponibilidadeResponse(BaseModel):
    id: uuid.UUID
    data: date
    bloqueado: bool

    model_config = {"from_attributes": True}


class ChacaraResponse(BaseModel):
    id: uuid.UUID
    nome: str
    descricao: str | None
    localizacao_destaque: str | None
    ativo: bool
    image_url: str | None
    owner_id: uuid.UUID | None

    capacidade: int
    quartos: int
    banheiros: int
    vagas: int
    piscinas: int
    churrasqueiras: int
    comodidades: str | None
    regras: str | None

    preco_diaria: Decimal
    preco_seg_qui: Decimal | None
    preco_sex_dom: Decimal | None
    preco_feriado: Decimal | None
    minimo_diarias: int
    taxa_limpeza: Decimal | None

    fotos: list[ChacaraFotoResponse] = []
    disponibilidades: list[ChacaraDisponibilidadeResponse] = []

    model_config = {"from_attributes": True}


class ChacaraCreate(BaseModel):
    nome: str
    descricao: str | None = None
    localizacao_destaque: str | None = None
    capacidade: int = 1
    quartos: int = 0
    banheiros: int = 0
    vagas: int = 0
    piscinas: int = 0
    churrasqueiras: int = 0
    comodidades: str | None = None
    regras: str | None = None
    preco_diaria: Decimal
    preco_seg_qui: Decimal | None = None
    preco_sex_dom: Decimal | None = None
    preco_feriado: Decimal | None = None
    minimo_diarias: int = 1
    taxa_limpeza: Decimal | None = None
    image_url: str | None = None
    owner_id: uuid.UUID | None = None


class ChacaraUpdate(BaseModel):
    nome: str | None = None
    descricao: str | None = None
    localizacao_destaque: str | None = None
    ativo: bool | None = None
    capacidade: int | None = None
    quartos: int | None = None
    banheiros: int | None = None
    vagas: int | None = None
    piscinas: int | None = None
    churrasqueiras: int | None = None
    comodidades: str | None = None
    regras: str | None = None
    preco_diaria: Decimal | None = None
    preco_seg_qui: Decimal | None = None
    preco_sex_dom: Decimal | None = None
    preco_feriado: Decimal | None = None
    minimo_diarias: int | None = None
    taxa_limpeza: Decimal | None = None


class DisponibilidadeUpdate(BaseModel):
    datas: list[date]
    bloqueado: bool
