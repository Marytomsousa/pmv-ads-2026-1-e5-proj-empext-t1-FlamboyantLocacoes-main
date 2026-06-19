import uuid
from decimal import Decimal
from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import Boolean, Date, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, UUIDMixin, TimestampMixin

if TYPE_CHECKING:
    from app.models.reserva import Reserva
    from app.models.usuario import Usuario


class Chacara(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "chacaras"

    # Informações básicas
    nome: Mapped[str] = mapped_column(String(150), nullable=False)
    descricao: Mapped[Optional[str]] = mapped_column(Text)
    localizacao_destaque: Mapped[Optional[str]] = mapped_column(Text)
    ativo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    image_url: Mapped[Optional[str]] = mapped_column(String(500))

    # Características
    capacidade: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    quartos: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    banheiros: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    vagas: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    piscinas: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    churrasqueiras: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    comodidades: Mapped[Optional[str]] = mapped_column(Text)
    regras: Mapped[Optional[str]] = mapped_column(Text)

    # Preços
    preco_diaria: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    preco_seg_qui: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    preco_sex_dom: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    preco_feriado: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))
    minimo_diarias: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    taxa_limpeza: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2))

    owner_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        ForeignKey("usuarios.id"), nullable=True, index=True
    )

    owner: Mapped[Optional["Usuario"]] = relationship("Usuario", lazy="select")
    reservas: Mapped[List["Reserva"]] = relationship("Reserva", back_populates="chacara")
    fotos: Mapped[List["ChacaraFoto"]] = relationship(
        "ChacaraFoto", back_populates="chacara", cascade="all, delete-orphan", order_by="ChacaraFoto.ordem"
    )
    disponibilidades: Mapped[List["ChacaraDisponibilidade"]] = relationship(
        "ChacaraDisponibilidade", back_populates="chacara", cascade="all, delete-orphan"
    )


class ChacaraFoto(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "chacara_fotos"

    chacara_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("chacaras.id", ondelete="CASCADE"), nullable=False, index=True
    )
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    is_capa: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    ordem: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    chacara: Mapped["Chacara"] = relationship("Chacara", back_populates="fotos")


class ChacaraDisponibilidade(Base, UUIDMixin):
    __tablename__ = "chacara_disponibilidade"

    chacara_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("chacaras.id", ondelete="CASCADE"), nullable=False, index=True
    )
    data: Mapped[Date] = mapped_column(Date, nullable=False)
    bloqueado: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    chacara: Mapped["Chacara"] = relationship("Chacara", back_populates="disponibilidades")
