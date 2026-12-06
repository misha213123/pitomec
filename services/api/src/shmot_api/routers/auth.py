from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from shmot_api.config import Settings, get_settings
from shmot_api.security.telegram import TelegramInitDataError
from shmot_api.security.telegram_replay import (
    PostgresTelegramReplayStore,
    TelegramReplayStore,
    TelegramReplayStoreUnavailableError,
)
from shmot_api.services.telegram_auth import (
    TelegramReplayDetectedError,
    validate_and_consume_telegram_init_data,
)

router = APIRouter(prefix="/auth", tags=["auth"])


class TelegramValidationRequest(BaseModel):
    init_data: str = Field(min_length=1, max_length=16_384)


class TelegramValidationResponse(BaseModel):
    valid: bool
    telegram_user_id: int


def get_replay_store(
    settings: Annotated[Settings, Depends(get_settings)],
) -> TelegramReplayStore:
    if not settings.database_url:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Telegram authentication is not configured",
        )
    return PostgresTelegramReplayStore(settings.database_url)


@router.post("/telegram/validate", response_model=TelegramValidationResponse)
def validate_telegram(
    payload: TelegramValidationRequest,
    settings: Annotated[Settings, Depends(get_settings)],
    replay_store: Annotated[TelegramReplayStore, Depends(get_replay_store)],
) -> TelegramValidationResponse:
    if not settings.telegram_bot_token:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Telegram authentication is not configured",
        )

    try:
        user = validate_and_consume_telegram_init_data(
            payload.init_data,
            bot_token=settings.telegram_bot_token,
            max_age_seconds=settings.telegram_auth_max_age_seconds,
            replay_store=replay_store,
        )
    except TelegramReplayStoreUnavailableError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Telegram authentication is temporarily unavailable",
        ) from error
    except (TelegramInitDataError, TelegramReplayDetectedError) as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Telegram authentication data",
        ) from error

    # This route validates transport authenticity and consumes initData exactly once. It
    # intentionally does not issue a session until account linking is implemented and tested.
    return TelegramValidationResponse(valid=True, telegram_user_id=user.telegram_user_id)
