import hashlib
import hmac
import json
from datetime import UTC, datetime, timedelta
from urllib.parse import urlencode

import pytest

from shmot_api.security.telegram import TelegramInitDataError, validate_telegram_init_data

BOT_TOKEN = "123456:test-token-for-tests-only"


def signed_init_data(auth_date: datetime) -> str:
    values = {
        "auth_date": str(int(auth_date.timestamp())),
        "query_id": "AAHdF6IQAAAAAN0XohDhrOrc",
        "user": json.dumps(
            {"id": 424242, "first_name": "Test", "username": "test_user"},
            separators=(",", ":"),
        ),
    }
    check_string = "\n".join(f"{key}={values[key]}" for key in sorted(values))
    secret = hmac.new(b"WebAppData", BOT_TOKEN.encode(), hashlib.sha256).digest()
    values["hash"] = hmac.new(secret, check_string.encode(), hashlib.sha256).hexdigest()
    return urlencode(values)


def test_valid_init_data_is_accepted() -> None:
    now = datetime(2026, 12, 6, 12, tzinfo=UTC)

    result = validate_telegram_init_data(
        signed_init_data(now - timedelta(seconds=30)),
        bot_token=BOT_TOKEN,
        now=now,
    )

    assert result.telegram_user_id == 424242
    assert result.username == "test_user"


def test_tampered_init_data_is_rejected() -> None:
    now = datetime(2026, 12, 6, 12, tzinfo=UTC)
    payload = signed_init_data(now).replace("test_user", "attacker")

    with pytest.raises(TelegramInitDataError, match="signature mismatch"):
        validate_telegram_init_data(payload, bot_token=BOT_TOKEN, now=now)


def test_expired_init_data_is_rejected() -> None:
    now = datetime(2026, 12, 6, 12, tzinfo=UTC)

    with pytest.raises(TelegramInitDataError, match="expired"):
        validate_telegram_init_data(
            signed_init_data(now - timedelta(minutes=11)),
            bot_token=BOT_TOKEN,
            now=now,
            max_age_seconds=600,
        )

