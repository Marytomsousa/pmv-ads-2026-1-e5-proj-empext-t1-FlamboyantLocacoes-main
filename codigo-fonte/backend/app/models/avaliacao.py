import uuid
from typing import TYPE_CHECKING, Optional
from sqlalchemy import ForeignKey, SmallInteger, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.models.base import Base, UUIDMixin, TimestampMixin

if TYPE_CHECKING:
    from app.models.reserva import Reserva


class Avaliacao(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "avaliacoes"

    reserva_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("reservas.id"), nullable=False, unique=True
    )
    usuario_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("usuarios.id"), nullable=False
    )
    nota: Mapped[int] = mapped_column(SmallInteger, nullable=False)
    comentario: Mapped[Optional[str]] = mapped_column(Text)

    reserva: Mapped["Reserva"] = relationship("Reserva", back_populates="avaliacao")
