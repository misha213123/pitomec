from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from shmot_api.config import get_settings
from shmot_api.routers import auth, health


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="SHMOT. API",
        version="0.1.0",
        docs_url="/docs" if settings.environment != "production" else None,
        redoc_url=None,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type", "X-Request-ID"],
    )
    app.include_router(health.router, prefix=settings.api_prefix)
    app.include_router(auth.router, prefix=settings.api_prefix)
    return app


app = create_app()

