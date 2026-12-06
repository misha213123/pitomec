from datetime import datetime
from typing import Protocol

import psycopg

from shmot_api.security.telegram import ValidatedTelegramUser


class TelegramReplayStore(Protocol):
    def consume(self, user: ValidatedTelegramUser, *, expires_at: datetime) -> bool: ...


class TelegramReplayStoreUnavailableError(RuntimeError):
    """Raised when durable replay state cannot be reached."""


class PostgresTelegramReplayStore:
    def __init__(self, database_url: str) -> None:
        self._database_url = database_url

    def consume(self, user: ValidatedTelegramUser, *, expires_at: datetime) -> bool:
        try:
            with (
                psycopg.connect(self._database_url) as connection,
                connection.cursor() as cursor,
            ):
                cursor.execute(
                    """
                    select public.consume_telegram_init_data(%s, %s, %s, %s)
                    """,
                    (
                        user.replay_fingerprint,
                        user.telegram_user_id,
                        user.auth_date,
                        expires_at,
                    ),
                )
                row = cursor.fetchone()
        except psycopg.Error as error:
            raise TelegramReplayStoreUnavailableError("durable replay store unavailable") from error
        return bool(row and row[0])
