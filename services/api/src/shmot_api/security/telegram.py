import hashlib
import hmac
import json
from dataclasses import dataclass
from datetime import UTC, datetime
from urllib.parse import parse_qsl


class TelegramInitDataError(ValueError):
    """Raised when Telegram Mini App initData cannot be trusted."""


@dataclass(frozen=True)
class ValidatedTelegramUser:
    telegram_user_id: int
    auth_date: datetime
    query_id: str | None
    username: str | None
    first_name: str | None
    replay_fingerprint: str


def validate_telegram_init_data(
    init_data: str,
    *,
    bot_token: str,
    max_age_seconds: int = 600,
    now: datetime | None = None,
) -> ValidatedTelegramUser:
    if not init_data or len(init_data) > 16_384:
        raise TelegramInitDataError("invalid initData length")
    if not bot_token:
        raise TelegramInitDataError("bot token is not configured")

    pairs = dict(parse_qsl(init_data, keep_blank_values=True, strict_parsing=True))
    received_hash = pairs.pop("hash", None)
    if not received_hash or len(received_hash) != 64:
        raise TelegramInitDataError("missing or malformed hash")

    data_check_string = "\n".join(f"{key}={pairs[key]}" for key in sorted(pairs))
    secret_key = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    expected_hash = hmac.new(secret_key, data_check_string.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(received_hash.lower(), expected_hash):
        raise TelegramInitDataError("signature mismatch")

    try:
        auth_timestamp = int(pairs["auth_date"])
    except (KeyError, TypeError, ValueError) as error:
        raise TelegramInitDataError("invalid auth_date") from error

    reference_time = now or datetime.now(UTC)
    auth_date = datetime.fromtimestamp(auth_timestamp, tz=UTC)
    age_seconds = (reference_time - auth_date).total_seconds()
    if age_seconds < -30:
        raise TelegramInitDataError("auth_date is in the future")
    if age_seconds > max_age_seconds:
        raise TelegramInitDataError("initData has expired")

    try:
        user = json.loads(pairs["user"])
        telegram_user_id = int(user["id"])
    except (KeyError, TypeError, ValueError, json.JSONDecodeError) as error:
        raise TelegramInitDataError("invalid user payload") from error

    if telegram_user_id <= 0:
        raise TelegramInitDataError("invalid Telegram user id")

    return ValidatedTelegramUser(
        telegram_user_id=telegram_user_id,
        auth_date=auth_date,
        query_id=pairs.get("query_id"),
        username=user.get("username"),
        first_name=user.get("first_name"),
        replay_fingerprint=hashlib.sha256(
            f"{data_check_string}\n{received_hash.lower()}".encode()
        ).hexdigest(),
    )
