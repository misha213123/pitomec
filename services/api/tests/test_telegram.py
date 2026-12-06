import hashlib
import hmac
import json
from datetime import UTC, datetime, timedelta
from urllib.parse import parse_qsl, urlencode

import pytest

from shmot_api.security.telegram import (
    TelegramInitDataError,
    ValidatedTelegramUser,
    validate_telegram_init_data,
)
from shmot_api.services.telegram_auth import (
    TelegramReplayDetectedError,
    validate_and_consume_telegram_init_data,
)

BOT_TOKEN = "123456:test-token-for-tests-only"


class TestReplayStore:
    __test__ = False

    def __init__(self) -> None:
        self.fingerprints: set[str] = set()
        self.last_expiry: datetime | None = None

    def consume(self, user: ValidatedTelegramUser, *, expires_at: datetime) -> bool:
        self.last_expiry = expires_at
        if user.replay_fingerprint in self.fingerprints:
            return False
        self.fingerprints.add(user.replay_fingerprint)
        return True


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
    assert len(result.replay_fingerprint) == 64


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


def test_replay_fingerprint_is_independent_of_query_parameter_order() -> None:
    now = datetime(2026, 12, 6, 12, tzinfo=UTC)
    payload = signed_init_data(now)
    reordered_payload = urlencode(list(reversed(parse_qsl(payload, keep_blank_values=True))))

    first = validate_telegram_init_data(payload, bot_token=BOT_TOKEN, now=now)
    reordered = validate_telegram_init_data(reordered_payload, bot_token=BOT_TOKEN, now=now)

    assert reordered.replay_fingerprint == first.replay_fingerprint


def test_validated_init_data_can_only_be_consumed_once() -> None:
    now = datetime(2026, 12, 6, 12, tzinfo=UTC)
    payload = signed_init_data(now - timedelta(seconds=30))
    replay_store = TestReplayStore()

    result = validate_and_consume_telegram_init_data(
        payload,
        bot_token=BOT_TOKEN,
        max_age_seconds=600,
        replay_store=replay_store,
        now=now,
    )

    assert result.telegram_user_id == 424242
    assert replay_store.last_expiry == result.auth_date + timedelta(seconds=600)

    with pytest.raises(TelegramReplayDetectedError, match="already consumed"):
        validate_and_consume_telegram_init_data(
            payload,
            bot_token=BOT_TOKEN,
            max_age_seconds=600,
            replay_store=replay_store,
            now=now,
        )
