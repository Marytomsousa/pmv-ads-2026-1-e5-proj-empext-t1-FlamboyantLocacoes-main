"""Smoke test independente de banco de dados.

Usa o TestClient síncrono do FastAPI direto sobre o app — não depende
das fixtures async de DB do conftest.py. Garante que /health sempre
tenha cobertura mesmo se o schema do banco mudar.
"""
from fastapi.testclient import TestClient

from app.main import app


def test_health_endpoint_returns_ok():
    client = TestClient(app)

    response = client.get("/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert "version" in payload
