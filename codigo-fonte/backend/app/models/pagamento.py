import uuid
from decimal import Decimal
from typing import TYPE_CHECKING, Optional
from sqlalchemy import ForeignKey, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, UUIDMixin, TimestampMixin

if TYPE_CHECKING:
    from app.models.reserva import Reserva


class Pagamento(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "pagamentos"

    reserva_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("reservas.id"), nullable=False, index=True
    )
    valor: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    metodo: Mapped[str] = mapped_column(String(30), nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pendente")
    referencia: Mapped[Optional[str]] = mapped_column(String(255))

    reserva: Mapped["Reserva"] = relationship("Reserva", back_populates="pagamentos")
