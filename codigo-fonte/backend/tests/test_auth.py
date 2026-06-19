import pytest
from httpx import AsyncClient

pytestmark = pytest.mark.asyncio(loop_scope="session")


CADASTRO_BASE = {
    "nome": "João Teste",
    "email": "joao.cadastro@teste.com",
    "cpf": "12345678901",
    "telefone": "11999999999",
    "senha": "senha1234",
}


async def test_cadastro_cliente_sucesso(client: AsyncClient):
    resp = await client.post("/api/v1/auth/cadastro", json=CADASTRO_BASE)
    assert resp.status_code == 201
    body = resp.json()
    assert body["email"] == CADASTRO_BASE["email"]
    assert body["nome"] == CADASTRO_BASE["nome"]
    assert body["perfil"] == "cliente"
    assert body["ativo"] is True
    assert "id" in body
    assert "senha_hash" not in body
    assert "senha" not in body


async def test_cadastro_normaliza_cpf_com_pontuacao(client: AsyncClient):
    payload = {**CADASTRO_BASE, "email": "norm@teste.com", "cpf": "123.456.789-01"}
    resp = await client.post("/api/v1/auth/cadastro", json=payload)
    assert resp.status_code == 201
    assert resp.json()["cpf"] == "12345678901"


async def test_cadastro_recusa_cpf_invalido(client: AsyncClient):
    payload = {**CADASTRO_BASE, "email": "x@teste.com", "cpf": "123"}
    resp = await client.post("/api/v1/auth/cadastro", json=payload)
    assert resp.status_code == 422


async def test_cadastro_recusa_senha_curta(client: AsyncClient):
    payload = {**CADASTRO_BASE, "email": "y@teste.com", "cpf": "11122233300", "senha": "abc"}
    resp = await client.post("/api/v1/auth/cadastro", json=payload)
    assert resp.status_code == 422


async def test_cadastro_ignora_perfil_no_payload(client: AsyncClient):
    payload = {**CADASTRO_BASE, "email": "z@teste.com", "cpf": "11122233322", "perfil": "admin"}
    resp = await client.post("/api/v1/auth/cadastro", json=payload)
    assert resp.status_code == 201
    assert resp.json()["perfil"] == "cliente"


async def test_login_sucesso_retorna_tokens(client: AsyncClient):
    await client.post("/api/v1/auth/cadastro", json=CADASTRO_BASE)
    resp = await client.post(
        "/api/v1/auth/login",
        json={"email": CADASTRO_BASE["email"], "senha": CADASTRO_BASE["senha"]},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["refresh_token"]
    assert body["user"]["email"] == CADASTRO_BASE["email"]
    assert body["user"]["perfil"] == "cliente"


async def test_login_senha_incorreta(client: AsyncClient):
    await client.post("/api/v1/auth/cadastro", json=CADASTRO_BASE)
    resp = await client.post(
        "/api/v1/auth/login",
        json={"email": CADASTRO_BASE["email"], "senha": "outra-senha"},
    )
    assert resp.status_code == 401


async def test_login_usuario_inexistente(client: AsyncClient):
    resp = await client.post(
        "/api/v1/auth/login",
        json={"email": "naoexiste@teste.com", "senha": "qualquer123"},
    )
    assert resp.status_code == 401


async def test_refresh_token_gera_novo_access(client: AsyncClient, cliente_auth: dict):
    resp = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": cliente_auth["refresh"]},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["access_token"]
    assert body["user"]["email"] == cliente_auth["user"]["email"]


async def test_refresh_recusa_token_invalido(client: AsyncClient):
    resp = await client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": "token.totalmente.invalido"},
    )
    assert resp.status_code == 401


async def test_logout_retorna_204(client: AsyncClient, cliente_auth: dict):
    resp = await client.post("/api/v1/auth/logout", headers=cliente_auth["headers"])
    assert resp.status_code == 204


async def test_logout_sem_token_recusa(client: AsyncClient):
    resp = await client.post("/api/v1/auth/logout")
    assert resp.status_code in (401, 403)


async def test_login_seta_cookies_httponly(client: AsyncClient, cliente_user):
    resp = await client.post(
        "/api/v1/auth/login",
        json={"email": cliente_user.email, "senha": "senha1234"},
    )
    assert resp.status_code == 200
    cookies = resp.cookies
    assert "flamboyant_access" in cookies
    assert "flamboyant_refresh" in cookies
    set_cookie = resp.headers.get_list("set-cookie")
    assert any("HttpOnly" in c for c in set_cookie)


async def test_logout_limpa_cookies(client: AsyncClient, cliente_auth: dict):
    resp = await client.post("/api/v1/auth/logout", headers=cliente_auth["headers"])
    assert resp.status_code == 204
    set_cookie = resp.headers.get_list("set-cookie")
    assert any("flamboyant_access" in c and "Max-Age=0" in c for c in set_cookie)


async def test_get_me_via_cookie_sem_header(client: AsyncClient, cliente_user):
    await client.post(
        "/api/v1/auth/login",
        json={"email": cliente_user.email, "senha": "senha1234"},
    )
    resp = await client.get("/api/v1/auth/me")
    assert resp.status_code == 200
    assert resp.json()["email"] == cliente_user.email


async def test_refresh_via_cookie_sem_body(client: AsyncClient, cliente_user):
    await client.post(
        "/api/v1/auth/login",
        json={"email": cliente_user.email, "senha": "senha1234"},
    )
    resp = await client.post("/api/v1/auth/refresh")
    assert resp.status_code == 200
    body = resp.json()
    assert body["access_token"]


async def test_forgot_password_sempre_aceita(client: AsyncClient):
    resp = await client.post(
        "/api/v1/auth/forgot-password",
        json={"email": "qualquer@teste.com"},
    )
    assert resp.status_code == 202


async def test_me_autenticado(client: AsyncClient, cliente_auth: dict):
    resp = await client.get("/api/v1/auth/me", headers=cliente_auth["headers"])
    assert resp.status_code == 200
    assert resp.json()["email"] == cliente_auth["user"]["email"]


async def test_me_sem_token_retorna_403(client: AsyncClient):
    resp = await client.get("/api/v1/auth/me")
    assert resp.status_code in (401, 403)


async def test_me_token_invalido_retorna_401(client: AsyncClient):
    resp = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalido.123.abc"},
    )
    assert resp.status_code == 401
