import uuid
from datetime import date
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.chacara import Chacara
from app.models.reserva import Reserva
from app.schemas.dashboard import OwnerDashboardSummary, CustomerDashboardSummary


class DashboardRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_summary(self, owner_id: uuid.UUID, owner_name: str) -> OwnerDashboardSummary:
        return await self.get_owner_summary(owner_id, owner_name)

    async def get_owner_summary(self, owner_id: uuid.UUID, owner_name: str) -> OwnerDashboardSummary:
        hoje = date.today()

        props_result = await self.db.execute(
            select(func.count(Chacara.id)).where(
                Chacara.owner_id == owner_id,
                Chacara.ativo.is_(True),
            )
        )
        properties_count = props_result.scalar_one() or 0

        chacara_ids_q = select(Chacara.id).where(Chacara.owner_id == owner_id)

        this_month_result = await self.db.execute(
            select(func.count(Reserva.id)).where(
                Reserva.chacara_id.in_(chacara_ids_q),
                func.extract("month", Reserva.data_inicio) == hoje.month,
                func.extract("year", Reserva.data_inicio) == hoje.year,
                Reserva.status != "cancelada",
            )
        )
        bookings_this_month = this_month_result.scalar_one() or 0

        future_result = await self.db.execute(
            select(func.count(Reserva.id)).where(
                Reserva.chacara_id.in_(chacara_ids_q),
                Reserva.data_inicio > hoje,
                Reserva.status != "cancelada",
            )
        )
        future_bookings = future_result.scalar_one() or 0

        revenue_result = await self.db.execute(
            select(func.coalesce(func.sum(Reserva.valor_total), 0)).where(
                Reserva.chacara_id.in_(chacara_ids_q),
                func.extract("month", Reserva.data_inicio) == hoje.month,
                func.extract("year", Reserva.data_inicio) == hoje.year,
                Reserva.status.in_(["confirmada", "concluida"]),
            )
        )
        monthly_revenue = float(revenue_result.scalar_one() or 0)

        return OwnerDashboardSummary(
            owner_name=owner_name,
            properties_count=properties_count,
            bookings_this_month=bookings_this_month,
            future_bookings=future_bookings,
            monthly_revenue=monthly_revenue,
        )

    async def get_customer_summary(self, customer_id: uuid.UUID, customer_name: str) -> CustomerDashboardSummary:
        hoje = date.today()

        upcoming_result = await self.db.execute(
            select(func.count(Reserva.id)).where(
                Reserva.usuario_id == customer_id,
                Reserva.data_inicio >= hoje,
                Reserva.status != "cancelada",
            )
        )
        upcoming_bookings = upcoming_result.scalar_one() or 0

        past_result = await self.db.execute(
            select(func.count(Reserva.id)).where(
                Reserva.usuario_id == customer_id,
                Reserva.data_fim < hoje,
                Reserva.status != "cancelada",
            )
        )
        past_bookings = past_result.scalar_one() or 0

        return CustomerDashboardSummary(
            customer_name=customer_name,
            upcoming_bookings=upcoming_bookings,
            past_bookings=past_bookings,
        )
