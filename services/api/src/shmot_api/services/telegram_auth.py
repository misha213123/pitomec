from datetime import UTC, datetime, timedelta

from shmot_api.security.telegram import ValidatedTelegramUser, validate_telegram_init_data
from shmot_api.security.telegram_replay import TelegramReplayStore


class TelegramReplayDetectedError(ValueError):
    """Raised when already consumed Telegram initData is presented again."""


def validate_and_consume_telegram_init_data(
    init_data: str,
    *,
    bot_token: str,
    max_age_seconds: int,
    replay_store: TelegramReplayStore,
    now: datetime | None = None,
) -> ValidatedTelegramUser:
    reference_time = now or datetime.now(UTC)
    user = validate_telegram_init_data(
        init_data,
        bot_token=bot_token,
        max_age_seconds=max_age_seconds,
        now=reference_time,
    )
    expires_at = user.auth_date + timedelta(seconds=max_age_seconds)
    if not replay_store.consume(user, expires_at=expires_at):
        raise TelegramReplayDetectedError("Telegram initData was already consumed")
    return user
