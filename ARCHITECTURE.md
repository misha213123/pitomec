# Архитектура SHMOT.

## Границы системы

```text
Web / PWA / Telegram WebView
          │ HTTPS
          ▼
React client ───── public reads guarded by RLS ───► Supabase Postgres/Storage
          │
          └──── sensitive commands ─► FastAPI ─► Postgres/Storage
                                      │
                                      ├─ Telegram Bot API/webhook
                                      └─ durable jobs ─► worker ─► moderation/search providers
```

Клиентская кодовая база едина. `platform adapter` инкапсулирует Telegram API, а обычный browser не зависит от SDK. Backend владеет Telegram-авторизацией, публикацией, модерацией, ролями, админскими действиями и любыми операциями с service role.

## Web

`apps/web` использует React, TypeScript, Vite, React Router, TanStack Query и Motion. Маршруты `/item/:id` и `/shop/:username` публичные. Текущий Vite SPA ещё не решает серверные Open Graph/SEO; до публичной беты нужен SSR/prerender или metadata gateway. Это известный архитектурный блокер, а не скрытая функция.

PWA не кеширует `/api/*` и `/admin/*`; приватный runtime cache пока сознательно отсутствует. Telegram-адаптер вызывает только доступные методы и имеет безопасный browser fallback.

## Идентичность и сессии

Внутренний субъект — UUID `profiles.id`, связанный с `auth.users.id`. Email/password обслуживает Supabase Auth. После создания `auth.users` защищённый trigger создаёт минимальный профиль и роль `user`; email не копируется в публичную таблицу. Telegram ID хранится как строковый `provider_subject` с уникальностью `(provider, provider_subject)`.

План Telegram-входа:

1. Клиент отправляет оригинальный `initData` backend по HTTPS.
2. Backend проверяет HMAC, `auth_date`, размер и payload.
3. Durable replay store атомарно принимает канонический SHA-256 fingerprint один раз; raw `initData`/`query_id` в БД не сохраняются.
4. Транзакция находит/создаёт связь Telegram → внутренний UUID.
5. Backend выдаёт короткую собственную сессию для backend-only data access либо использует документированный Supabase-supported механизм. Произвольные «Supabase JWT» запрещены.
6. Связывание с существующим Web-аккаунтом требует владения обеими сессиями и одноразового токена.

Сейчас реализованы шаг 2 и код шага 3: PostgreSQL RPC, fail-closed repository и канонический fingerprint. Migration ещё не применена к test DB. Validate endpoint сессию не выдаёт. Web Auth UI реализован условно и не считается интеграционно проверенным до применения migrations в test Supabase.

## Публикация и модерация

Черновик → приватный upload → `listing_revision` → durable `moderation_job` → проверка всех изображений/текста → Safe/Review/Rejected. Только backend может установить `published_revision_id` и скопировать обработанный derivative в `published`. При таймауте, ошибке или отсутствии провайдера запись остаётся непубличной.

`services/worker` будет отдельным процессом с общим Python package и атомарным получением задач через PostgreSQL. Render ephemeral disk не является хранилищем.

## API

Версия: `/api/v1`. Ошибки production не раскрывают stack traces. Текущие endpoints:

- `GET /api/v1/health`
- `GET /api/v1/ready`
- `POST /api/v1/auth/telegram/validate` — HMAC/age + одноразовое consume в PostgreSQL, без сессии; 503 при недоступной durable store

Следующий контракт: `POST /api/v1/auth/telegram/session` после durable replay и DB integration.

## Нерешённые решения

- SSR/prerender для публичных карточек.
- Конкретная очередь/worker topology на выбранном тарифе Render.
- ModerationProvider и VisualSearchProvider после проверки цены, приватности, лицензии и доступности в РБ.
- Production session strategy Web+Telegram после проверки актуальных возможностей Supabase.
