import uuid
from datetime import date
from decimal import Decimal
from typing import TYPE_CHECKING, List, Optional
from sqlalchemy import Date, ForeignKey, Integer, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, UUIDMixin, TimestampMixin

if TYPE_CHECKING:
    from app.models.usuario import Usuario
    from app.models.chacara import Chacara
    from app.models.pagamento import Pagamento
    from app.models.avaliacao import Avaliacao


class Reserva(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "reservas"

    usuario_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("usuarios.id"), nullable=False, index=True
    )
    chacara_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("chacaras.id"), nullable=False, index=True
    )
    data_inicio: Mapped[date] = mapped_column(Date, nullable=False)
    data_fim: Mapped[date] = mapped_column(Date, nullable=False)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="pendente")
    valor_total: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    num_hospedes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    observacoes: Mapped[Optional[str]] = mapped_column(Text)

    usuario: Mapped["Usuario"] = relationship("Usuario", back_populates="reservas")
    chacara: Mapped["Chacara"] = relationship("Chacara", back_populates="reservas")
    pagamentos: Mapped[List["Pagamento"]] = relationship("Pagamento", back_populates="reserva")
    avaliacao: Mapped[Optional["Avaliacao"]] = relationship(
        "Avaliacao", back_populates="reserva", uselist=False
    )
