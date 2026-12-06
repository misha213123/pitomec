# Развёртывание SHMOT.

Ни один облачный ресурс на текущем checkpoint не создан. Ниже — проверяемый порядок, не заявление о работающем production.

## Переменные окружения

Web (`apps/web/.env.example`):

- `VITE_API_URL` — публичный `/api/v1` URL.
- `VITE_SUPABASE_URL` — project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY` — только publishable/anon key при проверенном RLS.
- `VITE_TELEGRAM_BOT_USERNAME` — публичный username без токена.

API (`services/api/.env.example`):

- `SHMOT_ENVIRONMENT`, `SHMOT_API_PREFIX`, `SHMOT_CORS_ORIGINS`.
- `SHMOT_TELEGRAM_BOT_TOKEN` — secret backend only.
- `SHMOT_TELEGRAM_AUTH_MAX_AGE_SECONDS`.
- `SHMOT_SUPABASE_URL`, `SHMOT_SUPABASE_SERVICE_ROLE_KEY`, `SHMOT_DATABASE_URL` — secret backend only.

## Supabase

1. Создать отдельные test и production projects после проверки актуальных тарифов/доступности в РБ.
2. Применить migrations сначала в test. Не использовать production reset.
3. Настроить Auth redirect URLs, email confirmation/SMTP при необходимости.
4. Проверить RLS реальными anon/auth JWT и Storage isolation.
5. Настроить backup/restore и провести test restore; не обещать backup до проверки тарифа.

## Telegram

1. Владелец создаёт бота через BotFather и хранит token только в backend secrets.
2. После получения HTTPS URL настроить Main Mini App/menu button и разрешённый домен.
3. Production webhook должен иметь secret path/header, idempotency и durable update store.
4. Проверить Android/iOS: auth, BackButton, safe area, keyboard, фото, deep links, haptics.

## Render

Планируется Web/API и отдельный worker, но конфигурация не создаётся до выбора тарифов и проверки background-worker ограничений. API start command:

```text
uv run uvicorn shmot_api.main:app --host 0.0.0.0 --port $PORT
```

Перед test deploy добавить Dockerfile/render.yaml, health check `/api/v1/health`, CORS точных origins и secrets через Dashboard/Blueprint `sync: false`. Не использовать Render disk для пользовательских фото.

## Rollback

- Код: откат на предыдущий проверенный image/commit.
- БД: только forward-compatible migration или заранее проверенная compensating migration.
- Storage: не удалять старые derivatives до завершения совместимого deploy.
- При ошибке модерации переключить feature flag в fail-closed, не auto-publish.

## Первый администратор

Будет назначаться отдельной одноразовой CLI-командой по UUID подтверждённого аккаунта с audit entry. Первый зарегистрированный пользователь никогда не получает owner автоматически. MFA обязательно до публичного запуска.

