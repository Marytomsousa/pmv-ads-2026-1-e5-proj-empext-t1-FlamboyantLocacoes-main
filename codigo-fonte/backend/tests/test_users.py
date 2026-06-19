import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio(loop_scope="session")


BASE_USER = {
    "nome": "Usuário Base",
    "email": "base@teste.com",
    "cpf": "10120230345",
    "telefone": "11900000000",
    "senha": "senha1234",
}


async def test_criacao_usuario_sucesso(client: AsyncClient):
    resp = await client.post("/api/v1/auth/cadastro", json=BASE_USER)
    assert resp.status_code == 201
    body = resp.json()
    assert body["email"] == BASE_USER["email"]
    assert body["cpf"] == BASE_USER["cpf"]
    assert body["telefone"] == BASE_USER["telefone"]
    assert body["perfil"] == "cliente"


async def test_cadastro_publico_nao_promove_para_owner(client: AsyncClient):
    payload = {**BASE_USER, "email": "novoowner@teste.com", "cpf": "20212223240", "perfil": "owner"}
    resp = await client.post("/api/v1/auth/cadastro", json=payload)
    assert resp.status_code == 201
    assert resp.json()["perfil"] == "cliente"


async def test_email_duplicado_retorna_409(client: AsyncClient):
    await client.post("/api/v1/auth/cadastro", json=BASE_USER)
    duplicado = {**BASE_USER, "cpf": "30313233340"}
    resp = await client.post("/api/v1/auth/cadastro", json=duplicado)
    assert resp.status_code == 409
    assert "mail" in resp.json()["detail"].lower()


async def test_cpf_duplicado_retorna_409(client: AsyncClient):
    await client.post("/api/v1/auth/cadastro", json=BASE_USER)
    duplicado = {**BASE_USER, "email": "outro@teste.com"}
    resp = await client.post("/api/v1/auth/cadastro", json=duplicado)
    assert resp.status_code == 409
    assert "cpf" in resp.json()["detail"].lower()


async def test_cpf_duplicado_mesmo_com_pontuacao(client: AsyncClient):
    await client.post("/api/v1/auth/cadastro", json=BASE_USER)
    duplicado = {**BASE_USER, "email": "outro2@teste.com", "cpf": "101.202.303-45"}
    resp = await client.post("/api/v1/auth/cadastro", json=duplicado)
    assert resp.status_code == 409


async def test_get_perfil_retorna_dados_do_usuario(client: AsyncClient, cliente_auth: dict):
    resp = await client.get("/api/v1/usuarios/me", headers=cliente_auth["headers"])
    assert resp.status_code == 200
    body = resp.json()
    assert body["email"] == cliente_auth["user"]["email"]
    assert body["perfil"] == "cliente"


async def test_atualizar_perfil(client: AsyncClient, cliente_auth: dict):
    resp = await client.put(
        "/api/v1/usuarios/me",
        json={"nome": "Nome Atualizado", "telefone": "11912345678"},
        headers=cliente_auth["headers"],
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["nome"] == "Nome Atualizado"
    assert body["telefone"] == "11912345678"


async def test_atualizar_perfil_parcial_ignora_none(client: AsyncClient, cliente_auth: dict):
    resp = await client.put(
        "/api/v1/usuarios/me",
        json={"nome": "Apenas Nome"},
        headers=cliente_auth["headers"],
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["nome"] == "Apenas Nome"


async def test_get_perfil_sem_token(client: AsyncClient):
    resp = await client.get("/api/v1/usuarios/me")
    assert resp.status_code in (401, 403)


async def test_listar_usuarios_admin_only(client: AsyncClient, admin_auth: dict, cliente_user):
    resp = await client.get("/api/v1/admin/usuarios", headers=admin_auth["headers"])
    assert resp.status_code == 200
    emails = [u["email"] for u in resp.json()]
    assert cliente_user.email in emails


async def test_listar_usuarios_recusa_cliente(client: AsyncClient, cliente_auth: dict):
    resp = await client.get("/api/v1/admin/usuarios", headers=cliente_auth["headers"])
    assert resp.status_code == 403


async def test_listar_usuarios_recusa_owner(client: AsyncClient, owner_auth: dict):
    resp = await client.get("/api/v1/admin/usuarios", headers=owner_auth["headers"])
    assert resp.status_code == 403


async def test_admin_promove_cliente_para_owner(
    client: AsyncClient, admin_auth: dict, cliente_user
):
    resp = await client.patch(
        f"/api/v1/admin/usuarios/{cliente_user.id}/perfil",
        json={"perfil": "owner"},
        headers=admin_auth["headers"],
    )
    assert resp.status_code == 200
    assert resp.json()["perfil"] == "owner"


async def test_admin_nao_pode_se_rebaixar(client: AsyncClient, admin_auth: dict):
    resp = await client.patch(
        f"/api/v1/admin/usuarios/{admin_auth['user']['id']}/perfil",
        json={"perfil": "cliente"},
        headers=admin_auth["headers"],
    )
    assert resp.status_code == 403


async def test_promocao_recusa_perfil_invalido(
    client: AsyncClient, admin_auth: dict, cliente_user
):
    resp = await client.patch(
        f"/api/v1/admin/usuarios/{cliente_user.id}/perfil",
        json={"perfil": "root"},
        headers=admin_auth["headers"],
    )
    assert resp.status_code == 422


async def test_owner_nao_pode_promover(
    client: AsyncClient, owner_auth: dict, cliente_user
):
    resp = await client.patch(
        f"/api/v1/admin/usuarios/{cliente_user.id}/perfil",
        json={"perfil": "admin"},
        headers=owner_auth["headers"],
    )
    assert resp.status_code == 403


async def test_cliente_nao_pode_promover(
    client: AsyncClient, cliente_auth: dict, owner_user
):
    resp = await client.patch(
        f"/api/v1/admin/usuarios/{owner_user.id}/perfil",
        json={"perfil": "admin"},
        headers=cliente_auth["headers"],
    )
    assert resp.status_code == 403
