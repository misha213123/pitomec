# SHMOT.

SHMOT. — разрабатываемая социальная fashion-платформа Беларуси: адаптивный сайт, PWA и Telegram Mini App на общей базе. Это ранний инженерный checkpoint, не готовый публичный сервис.

## Что уже можно запустить

- React/Vite-клиент с mobile/desktop-композицией, demo-лентой, жестом смены карточки, клавиатурой, reduced-motion и shared transition к детали.
- PWA manifest/service worker и безопасный Telegram UI-адаптер с browser fallback.
- Email/password Auth UI, восстановление пароля и profile bootstrap migration; работают после настройки Supabase env и применения migrations.
- FastAPI health/readiness и криптографическая проверка Telegram Mini App `initData` без выдачи сессии.
- Начальная Supabase/PostgreSQL migration с сущностями, ограничениями, RLS и storage buckets.

Demo-карточки синтетические и явно помечены. Они не являются объявлениями и не хранятся в БД.

## Требования

- Node.js 22+ и npm 10+.
- Python 3.12 или 3.13 и [uv](https://docs.astral.sh/uv/).
- Для данных: Supabase CLI/Docker или отдельный тестовый Supabase project.

## Запуск Web на Windows

```powershell
git clone https://github.com/misha213123/pitomec.git
Set-Location pitomec
npm install
Copy-Item apps/web/.env.example apps/web/.env
npm run dev
```

Открыть `http://localhost:5173`. Пустые Supabase-переменные допустимы только для текущей изолированной demo-ленты; `/auth` и `/profile` честно покажут, что авторизация не подключена.

## Запуск API на Windows

```powershell
Set-Location services/api
uv sync
Copy-Item .env.example .env
uv run uvicorn shmot_api.main:app --reload --host 127.0.0.1 --port 8000
```

Проверка: `http://127.0.0.1:8000/api/v1/health`. Telegram validate вернёт 503, пока `SHMOT_TELEGRAM_BOT_TOKEN` не задан в локальном `.env` или секретах хостинга.

## Проверки

```powershell
npm run lint
npm run typecheck
npm test
npm run build
Set-Location services/api
uv run ruff check .
uv run pytest
```

## Документация

- Полное ТЗ: `PROJECT_SPEC.md`
- Текущий checkpoint: `HANDOFF.md`
- Архитектура и БД: `ARCHITECTURE.md`, `DATABASE.md`
- Деплой: `DEPLOYMENT.md`
- Безопасность и тесты: `docs/SECURITY.md`, `docs/TESTING.md`
