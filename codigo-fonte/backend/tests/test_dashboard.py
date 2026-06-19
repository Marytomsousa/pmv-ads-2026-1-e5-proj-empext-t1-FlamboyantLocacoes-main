from datetime import date, timedelta
from decimal import Decimal

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.chacara import Chacara
from app.models.reserva import Reserva
from app.models.usuario import Usuario


pytestmark = pytest.mark.asyncio(loop_scope="session")


async def test_owner_dashboard_sem_dados(
    client: AsyncClient, owner_auth: dict
):
    resp = await client.get("/api/v1/owner/dashboard", headers=owner_auth["headers"])
    assert resp.status_code == 200
    body = resp.json()
    assert body["owner_name"] == owner_auth["user"]["nome"]
    assert body["properties_count"] == 0
    assert body["bookings_this_month"] == 0
    assert body["future_bookings"] == 0
    assert body["monthly_revenue"] == 0


async def test_owner_dashboard_conta_propriedades(
    client: AsyncClient, owner_auth: dict, chacara_owner: Chacara
):
    resp = await client.get("/api/v1/owner/dashboard", headers=owner_auth["headers"])
    assert resp.status_code == 200
    assert resp.json()["properties_count"] == 1


async def test_owner_dashboard_summary_endpoint(
    client: AsyncClient, owner_auth: dict, chacara_owner: Chacara
):
    resp = await client.get("/api/v1/dashboard/summary", headers=owner_auth["headers"])
    assert resp.status_code == 200
    body = resp.json()
    assert body["properties_count"] == 1
    assert "monthly_revenue" in body


async def test_owner_dashboard_calcula_reservas_mes_e_receita(
    client: AsyncClient,
    db_session: AsyncSession,
    owner_auth: dict,
    chacara_owner: Chacara,
    cliente_user: Usuario,
):
    hoje = date.today()
    inicio_mes = hoje.replace(day=10) if hoje.day < 10 else hoje.replace(day=1)
    fim_mes = inicio_mes + timedelta(days=2)

    db_session.add_all([
        Reserva(
            usuario_id=cliente_user.id,
            chacara_id=chacara_owner.id,
            data_inicio=inicio_mes,
            data_fim=fim_mes,
            status="confirmada",
            valor_total=Decimal("1000.00"),
            num_hospedes=10,
        ),
        Reserva(
            usuario_id=cliente_user.id,
            chacara_id=chacara_owner.id,
            data_inicio=inicio_mes + timedelta(days=5),
            data_fim=inicio_mes + timedelta(days=7),
            status="cancelada",
            valor_total=Decimal("500.00"),
            num_hospedes=5,
        ),
    ])
    await db_session.commit()

    resp = await client.get("/api/v1/owner/dashboard", headers=owner_auth["headers"])
    assert resp.status_code == 200
    body = resp.json()
    assert body["bookings_this_month"] == 1
    assert body["monthly_revenue"] == 1000.0


async def test_owner_dashboard_conta_reservas_futuras(
    client: AsyncClient,
    db_session: AsyncSession,
    owner_auth: dict,
    chacara_owner: Chacara,
    cliente_user: Usuario,
):
    futuro_inicio = date.today() + timedelta(days=60)
    db_session.add(
        Reserva(
            usuario_id=cliente_user.id,
            chacara_id=chacara_owner.id,
            data_inicio=futuro_inicio,
            data_fim=futuro_inicio + timedelta(days=2),
            status="confirmada",
            valor_total=Decimal("800.00"),
            num_hospedes=8,
        )
    )
    await db_session.commit()

    resp = await client.get("/api/v1/owner/dashboard", headers=owner_auth["headers"])
    assert resp.status_code == 200
    assert resp.json()["future_bookings"] >= 1


async def test_dashboard_owner_recusa_cliente(client: AsyncClient, cliente_auth: dict):
    resp = await client.get("/api/v1/owner/dashboard", headers=cliente_auth["headers"])
    assert resp.status_code == 403


async def test_dashboard_owner_sem_token(client: AsyncClient):
    resp = await client.get("/api/v1/owner/dashboard")
    assert resp.status_code in (401, 403)


async def test_customer_dashboard_zerado(client: AsyncClient, cliente_auth: dict):
    resp = await client.get("/api/v1/customer/dashboard", headers=cliente_auth["headers"])
    assert resp.status_code == 200
    body = resp.json()
    assert body["customer_name"] == cliente_auth["user"]["nome"]
    assert body["upcoming_bookings"] == 0
    assert body["past_bookings"] == 0


async def test_customer_dashboard_conta_reservas(
    client: AsyncClient,
    db_session: AsyncSession,
    cliente_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    hoje = date.today()
    db_session.add_all([
        Reserva(
            usuario_id=cliente_user.id,
            chacara_id=chacara_owner.id,
            data_inicio=hoje + timedelta(days=10),
            data_fim=hoje + timedelta(days=12),
            status="confirmada",
            valor_total=Decimal("400.00"),
            num_hospedes=4,
        ),
        Reserva(
            usuario_id=cliente_user.id,
            chacara_id=chacara_owner.id,
            data_inicio=hoje - timedelta(days=30),
            data_fim=hoje - timedelta(days=28),
            status="concluida",
            valor_total=Decimal("400.00"),
            num_hospedes=4,
        ),
    ])
    await db_session.commit()

    resp = await client.get("/api/v1/customer/dashboard", headers=cliente_auth["headers"])
    assert resp.status_code == 200
    body = resp.json()
    assert body["upcoming_bookings"] == 1
    assert body["past_bookings"] == 1


async def test_customer_dashboard_recusa_owner(client: AsyncClient, owner_auth: dict):
    resp = await client.get("/api/v1/customer/dashboard", headers=owner_auth["headers"])
    assert resp.status_code == 403
