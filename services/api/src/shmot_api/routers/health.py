from datetime import UTC, datetime

from fastapi import APIRouter

router = APIRouter(tags=["system"])


@router.get("/health")
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "shmot-api",
        "time": datetime.now(UTC).isoformat(),
    }


@router.get("/ready")
def ready() -> dict[str, str]:
    # Database and queue probes are added when those clients are wired.
    return {"status": "accepting-requests", "dependencies": "not-configured"}

