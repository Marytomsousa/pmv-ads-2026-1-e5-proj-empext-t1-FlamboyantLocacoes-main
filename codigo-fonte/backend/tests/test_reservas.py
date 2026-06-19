from datetime import date, timedelta
from decimal import Decimal

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_senha
from app.models.chacara import Chacara
from app.models.reserva import Reserva
from app.models.usuario import Usuario


pytestmark = pytest.mark.asyncio(loop_scope="session")


def _periodo_futuro(offset_dias: int = 30, duracao: int = 2) -> dict:
    inicio = date.today() + timedelta(days=offset_dias)
    fim = inicio + timedelta(days=duracao)
    return {"data_inicio": inicio.isoformat(), "data_fim": fim.isoformat()}


async def test_criar_reserva_sucesso(
    client: AsyncClient,
    cliente_auth: dict,
    chacara_owner: Chacara,
):
    payload = {
        "chacara_id": str(chacara_owner.id),
        **_periodo_futuro(),
        "num_hospedes": 10,
        "observacoes": "Aniversário",
    }
    resp = await client.post(
        "/api/v1/reservas/", json=payload, headers=cliente_auth["headers"]
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["status"] == "pendente"
    assert body["chacara_id"] == str(chacara_owner.id)
    assert body["usuario_id"] == cliente_auth["user"]["id"]
    assert body["num_hospedes"] == 10
    assert float(body["valor_total"]) == 1250.0


async def test_criar_reserva_data_invalida(
    client: AsyncClient,
    cliente_auth: dict,
    chacara_owner: Chacara,
):
    inicio = date.today() + timedelta(days=10)
    payload = {
        "chacara_id": str(chacara_owner.id),
        "data_inicio": inicio.isoformat(),
        "data_fim": inicio.isoformat(),
        "num_hospedes": 5,
    }
    resp = await client.post(
        "/api/v1/reservas/", json=payload, headers=cliente_auth["headers"]
    )
    assert resp.status_code == 422


async def test_criar_reserva_chacara_inexistente(
    client: AsyncClient, cliente_auth: dict
):
    payload = {
        "chacara_id": "00000000-0000-0000-0000-000000000000",
        **_periodo_futuro(),
    }
    resp = await client.post(
        "/api/v1/reservas/", json=payload, headers=cliente_auth["headers"]
    )
    assert resp.status_code == 404


async def test_criar_reserva_conflito(
    client: AsyncClient,
    cliente_auth: dict,
    chacara_owner: Chacara,
):
    payload = {
        "chacara_id": str(chacara_owner.id),
        **_periodo_futuro(offset_dias=45),
    }
    headers = cliente_auth["headers"]
    primeira = await client.post("/api/v1/reservas/", json=payload, headers=headers)
    assert primeira.status_code == 201
    segunda = await client.post("/api/v1/reservas/", json=payload, headers=headers)
    assert segunda.status_code == 409


async def test_criar_reserva_sem_token(
    client: AsyncClient, chacara_owner: Chacara
):
    payload = {"chacara_id": str(chacara_owner.id), **_periodo_futuro()}
    resp = await client.post("/api/v1/reservas/", json=payload)
    assert resp.status_code in (401, 403)


async def test_listar_minhas_reservas(
    client: AsyncClient,
    db_session: AsyncSession,
    cliente_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    db_session.add(
        Reserva(
            usuario_id=cliente_user.id,
            chacara_id=chacara_owner.id,
            data_inicio=date.today() + timedelta(days=15),
            data_fim=date.today() + timedelta(days=17),
            status="confirmada",
            valor_total=Decimal("1000.00"),
            num_hospedes=12,
        )
    )
    await db_session.commit()

    resp = await client.get("/api/v1/reservas/", headers=cliente_auth["headers"])
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) == 1
    assert body[0]["status"] == "confirmada"
    assert body[0]["chacara_nome"] == chacara_owner.nome
    assert body[0]["chacara_owner_nome"] == "Owner Teste"
    assert body[0]["chacara_owner_telefone"] == "11977776666"


async def test_listar_minhas_reservas_sem_token(client: AsyncClient):
    resp = await client.get("/api/v1/reservas/")
    assert resp.status_code in (401, 403)


async def test_listar_owner_filtro_futuro(
    client: AsyncClient,
    db_session: AsyncSession,
    owner_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    futuro = date.today() + timedelta(days=40)
    db_session.add(
        Reserva(
            usuario_id=cliente_user.id,
            chacara_id=chacara_owner.id,
            data_inicio=futuro,
            data_fim=futuro + timedelta(days=2),
            status="confirmada",
            valor_total=Decimal("900.00"),
            num_hospedes=10,
        )
    )
    await db_session.commit()

    resp = await client.get(
        "/api/v1/reservas/owner?filter=future", headers=owner_auth["headers"]
    )
    assert resp.status_code == 200
    body = resp.json()
    assert len(body) == 1
    assert body[0]["chacara_nome"] == chacara_owner.nome
    assert body[0]["guest_name"] == cliente_user.nome


async def test_listar_owner_filtro_padrao_this_month(
    client: AsyncClient, owner_auth: dict, chacara_owner: Chacara
):
    resp = await client.get("/api/v1/reservas/owner", headers=owner_auth["headers"])
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


async def test_listar_owner_recusa_cliente(
    client: AsyncClient, cliente_auth: dict
):
    resp = await client.get("/api/v1/reservas/owner", headers=cliente_auth["headers"])
    assert resp.status_code == 403


async def test_atualizar_status_owner(
    client: AsyncClient,
    db_session: AsyncSession,
    owner_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    reserva = Reserva(
        usuario_id=cliente_user.id,
        chacara_id=chacara_owner.id,
        data_inicio=date.today() + timedelta(days=20),
        data_fim=date.today() + timedelta(days=22),
        status="pendente",
        valor_total=Decimal("700.00"),
        num_hospedes=6,
    )
    db_session.add(reserva)
    await db_session.commit()
    await db_session.refresh(reserva)

    resp = await client.patch(
        f"/api/v1/reservas/{reserva.id}/status",
        json={"status": "confirmada"},
        headers=owner_auth["headers"],
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "confirmada"


async def test_atualizar_status_recusa_cliente(
    client: AsyncClient,
    db_session: AsyncSession,
    cliente_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    reserva = Reserva(
        usuario_id=cliente_user.id,
        chacara_id=chacara_owner.id,
        data_inicio=date.today() + timedelta(days=25),
        data_fim=date.today() + timedelta(days=27),
        status="pendente",
        valor_total=Decimal("700.00"),
        num_hospedes=6,
    )
    db_session.add(reserva)
    await db_session.commit()
    await db_session.refresh(reserva)

    resp = await client.patch(
        f"/api/v1/reservas/{reserva.id}/status",
        json={"status": "confirmada"},
        headers=cliente_auth["headers"],
    )
    assert resp.status_code == 403


async def test_atualizar_status_invalido(
    client: AsyncClient,
    db_session: AsyncSession,
    owner_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    reserva = Reserva(
        usuario_id=cliente_user.id,
        chacara_id=chacara_owner.id,
        data_inicio=date.today() + timedelta(days=18),
        data_fim=date.today() + timedelta(days=20),
        status="pendente",
        valor_total=Decimal("700.00"),
        num_hospedes=6,
    )
    db_session.add(reserva)
    await db_session.commit()
    await db_session.refresh(reserva)

    resp = await client.patch(
        f"/api/v1/reservas/{reserva.id}/status",
        json={"status": "estado-invalido"},
        headers=owner_auth["headers"],
    )
    assert resp.status_code == 422


async def test_atualizar_status_owner_de_chacara_alheia_recusa(
    client: AsyncClient,
    db_session: AsyncSession,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    outro_owner = Usuario(
        nome="Outro Owner",
        email="outro.owner@teste.com",
        cpf="33344455566",
        senha_hash=hash_senha("senha1234"),
        perfil="owner",
        ativo=True,
    )
    db_session.add(outro_owner)
    reserva = Reserva(
        usuario_id=cliente_user.id,
        chacara_id=chacara_owner.id,
        data_inicio=date.today() + timedelta(days=30),
        data_fim=date.today() + timedelta(days=32),
        status="pendente",
        valor_total=Decimal("700.00"),
        num_hospedes=6,
    )
    db_session.add(reserva)
    await db_session.commit()
    await db_session.refresh(reserva)

    login = await client.post(
        "/api/v1/auth/login",
        json={"email": outro_owner.email, "senha": "senha1234"},
    )
    assert login.status_code == 200
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    resp = await client.patch(
        f"/api/v1/reservas/{reserva.id}/status",
        json={"status": "confirmada"},
        headers=headers,
    )
    assert resp.status_code == 403


async def test_atualizar_status_admin_pode_qualquer_reserva(
    client: AsyncClient,
    db_session: AsyncSession,
    admin_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    reserva = Reserva(
        usuario_id=cliente_user.id,
        chacara_id=chacara_owner.id,
        data_inicio=date.today() + timedelta(days=33),
        data_fim=date.today() + timedelta(days=35),
        status="pendente",
        valor_total=Decimal("700.00"),
        num_hospedes=6,
    )
    db_session.add(reserva)
    await db_session.commit()
    await db_session.refresh(reserva)

    resp = await client.patch(
        f"/api/v1/reservas/{reserva.id}/status",
        json={"status": "confirmada"},
        headers=admin_auth["headers"],
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "confirmada"


async def test_cancelar_reserva_propria(
    client: AsyncClient,
    db_session: AsyncSession,
    cliente_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    reserva = Reserva(
        usuario_id=cliente_user.id,
        chacara_id=chacara_owner.id,
        data_inicio=date.today() + timedelta(days=12),
        data_fim=date.today() + timedelta(days=14),
        status="pendente",
        valor_total=Decimal("400.00"),
        num_hospedes=4,
    )
    db_session.add(reserva)
    await db_session.commit()
    await db_session.refresh(reserva)

    resp = await client.patch(
        f"/api/v1/reservas/{reserva.id}/cancelar",
        headers=cliente_auth["headers"],
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "cancelada"


async def test_cancelar_reserva_de_outro_usuario(
    client: AsyncClient,
    db_session: AsyncSession,
    owner_auth: dict,
    cliente_user: Usuario,
    chacara_owner: Chacara,
):
    reserva = Reserva(
        usuario_id=cliente_user.id,
        chacara_id=chacara_owner.id,
        data_inicio=date.today() + timedelta(days=11),
        data_fim=date.today() + timedelta(days=13),
        status="pendente",
        valor_total=Decimal("400.00"),
        num_hospedes=4,
    )
    db_session.add(reserva)
    await db_session.commit()
    await db_session.refresh(reserva)

    resp = await client.patch(
        f"/api/v1/reservas/{reserva.id}/cancelar",
        headers=owner_auth["headers"],
    )
    assert resp.status_code == 403
