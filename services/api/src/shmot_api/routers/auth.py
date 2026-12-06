from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from shmot_api.config import get_settings
from shmot_api.security.telegram import TelegramInitDataError, validate_telegram_init_data

router = APIRouter(prefix="/auth", tags=["auth"])


class TelegramValidationRequest(BaseModel):
    init_data: str = Field(min_length=1, max_length=16_384)


class TelegramValidationResponse(BaseModel):
    valid: bool
    telegram_user_id: int


@router.post("/telegram/validate", response_model=TelegramValidationResponse)
def validate_telegram(payload: TelegramValidationRequest) -> TelegramValidationResponse:
    settings = get_settings()
    if not settings.telegram_bot_token:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Telegram authentication is not configured",
        )

    try:
        user = validate_telegram_init_data(
            payload.init_data,
            bot_token=settings.telegram_bot_token,
            max_age_seconds=settings.telegram_auth_max_age_seconds,
        )
    except TelegramInitDataError as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Telegram authentication data",
        ) from error

    # This route validates transport authenticity only. It intentionally does not issue a
    # session until durable replay protection and account linking are connected to PostgreSQL.
    return TelegramValidationResponse(valid=True, telegram_user_id=user.telegram_user_id)

