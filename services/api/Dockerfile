FROM python:3.13-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_NO_PROGRESS=1

WORKDIR /app

RUN pip install --no-cache-dir uv==0.12.24

COPY pyproject.toml uv.lock ./
COPY src ./src
RUN uv sync --frozen --no-dev

RUN useradd --create-home --uid 10001 shmot
USER shmot

EXPOSE 8000
CMD ["sh", "-c", "uv run --no-sync uvicorn shmot_api.main:app --host 0.0.0.0 --port ${PORT:-8000}"]

