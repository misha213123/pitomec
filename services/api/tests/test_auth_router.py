from fastapi.testclient import TestClient

from shmot_api.config import Settings, get_settings
from shmot_api.main import app


def test_telegram_auth_fails_closed_without_configuration() -> None:
    app.dependency_overrides[get_settings] = lambda: Settings(
        telegram_bot_token=None,
        database_url=None,
    )

    try:
        response = TestClient(app).post(
            "/api/v1/auth/telegram/validate",
            json={"init_data": "not-trusted"},
        )
    finally:
        app.dependency_overrides.clear()

    assert response.status_code == 503
    assert response.json() == {"detail": "Telegram authentication is not configured"}
