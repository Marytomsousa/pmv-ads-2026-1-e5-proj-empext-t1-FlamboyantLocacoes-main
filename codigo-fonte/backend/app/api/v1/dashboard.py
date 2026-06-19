from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.schemas.dashboard import OwnerDashboardSummary, CustomerDashboardSummary
from app.repositories.dashboard_repository import DashboardRepository
from app.api.deps import get_current_user, require_admin, require_customer
from app.models.usuario import Usuario

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard/summary", response_model=OwnerDashboardSummary)
async def get_summary(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_admin),
):
    repo = DashboardRepository(db)
    return await repo.get_owner_summary(current_user.id, current_user.nome)


@router.get("/admin/painel", response_model=OwnerDashboardSummary)
async def admin_painel(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_admin),
):
    repo = DashboardRepository(db)
    return await repo.get_owner_summary(current_user.id, current_user.nome)


@router.get("/customer/dashboard", response_model=CustomerDashboardSummary)
async def customer_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: Usuario = Depends(require_customer),
):
    repo = DashboardRepository(db)
    return await repo.get_customer_summary(current_user.id, current_user.nome)
