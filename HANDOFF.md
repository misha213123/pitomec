# SHMOT. — Current handoff

- Дата обновления (UTC): 2026-12-06
- Репозиторий: https://github.com/misha213123/pitomec
- Основная ветка: `main` (remote был пуст, веток/коммитов не было)
- Текущая рабочая ветка: `codex/foundation`
- Последний проверенный checkpoint/commit: `2b655b0 feat: add Supabase email auth foundation`; текущий replay checkpoint определяется через `git log -1 --oneline`
- Remote/PR: `origin/codex/foundation` создан и push проверен; PR не создавался
- Текущий этап: этап 0 DONE, этап 1 foundation IN PROGRESS
- Точная цель продукта: Беларусь, Web + TG Mini App + PWA, общая БД, premium fashion motion, mobile seller, автоматическая модерация, админка, визуальный поиск.

## Что реально реализовано

- `apps/web`: запускаемый React/Vite-клиент, mobile/desktop shell, ключевые маршруты, PWA manifest/SW.
- `apps/web/src/features/feed`: локальная синтетическая demo-лента, swipe/keyboard/wheel, like только в памяти, detail/shared transition, reduced-motion.
- `apps/web/src/lib/telegram.ts`: безопасный UI adapter `ready/expand/BackButton`; browser работает без Telegram.
- `apps/web/src/features/auth`: conditional email registration/login/reset/update, session restore, local sign-out and honest unconfigured states.
- `supabase/migrations/20261206223500_auth_profile_bootstrap.sql`: atomic profile + default user role bootstrap; email не копируется в публичный профиль.
- `services/api`: FastAPI health/readiness и Telegram HMAC/auth_date validator. Validate endpoint сессий не выдаёт.
- `services/api` + replay migration: канонический fingerprint, durable consume/purge RPC, PostgreSQL repository и fail-closed 503; DB integration не проверена.
- `supabase/migrations/20261206190000_initial_foundation.sql`: начальная schema/RLS/storage; файл ещё не применялся к реальной БД.
- Документация и исходное ТЗ сохранены в репозитории.

## Что сейчас не работает / не проверено

- Нет подключённого Supabase/Auth/Storage, реальных пользователей, listings или постоянных likes.
- Auth code/build готовы, но signup/login/profile trigger не проверены на test Supabase.
- Telegram replay code реализован, но RPC не применён/не проверен; account resolution, сессии, linking, BotFather/webhook и device-проверка отсутствуют.
- Нет upload wizard, worker, moderation provider, admin, visual search, recommendations, notifications, SSR/OG.
- SQL migration NOT VERIFIED на Supabase; storage policies и role isolation требуют integration tests.
- PWA SVG icon может потребовать PNG 192/512 после installability audit.
- Build chain: 4 moderate dev-only advisory через Workbox/`glob`; runtime audit чистый. Ломающее `audit fix --force` не применять.
- Visual reference не приложен; UI построен только по текстовому описанию.

## Что делалось последним

- Создан монорепозиторий и lock-файлы.
- Добавлены Web/API/SQL foundation, тесты, CI и обязательные документы.
- Последним добавлены Supabase Auth client/UI, profile states, config tests и отдельный profile bootstrap migration.
- Затем добавлена code-level durable Telegram replay protection без выдачи сессии.
- Исходный `SHMOT_CODEX_FULL_PROMPT.txt` скопирован как `PROJECT_SPEC.md`; SHA-256 обоих: `9CF38951FBE875DD8E9DFF0C74CB58401718F707290CF9044BB7DA2210BA207A`.

## Одна следующая задача

- ID: **AUTH-002**, часть account resolution (пока DB integration заблокирована Docker).
- Цель: безопасный flow существующей Telegram identity и saga создания нового auth user без автоматического связывания по email/username; production session по-прежнему не выдавать.
- Критерии: явные состояния existing/new/conflict; уникальность provider subject; compensating cleanup для race/orphan; unit tests конфликтов; документированный переход к AUTH-003.
- Сначала прочитать: `AGENTS.md`, `ARCHITECTURE.md`, `docs/SECURITY.md`, обе migrations, `security/telegram.py`.
- Вероятно менять: новая forward migration при необходимости, `services/api/src/shmot_api` identity/repository modules и tests, связанные документы.
- Не менять: не использовать memory cache как production replay protection, не создавать произвольный Supabase JWT, не связывать аккаунты по email/username.

## Инфраструктура и блокеры

- Supabase: not configured / обе migrations not verified; Docker Desktop открыт, daemon недоступен.
- Render/Vercel: not configured; платные ресурсы не активированы.
- Telegram: bot/token/domain not configured; token нужен только как secret владельца позднее.
- Moderation/AI: provider not selected; production публикация пользовательских фото должна оставаться закрытой.
- Требуемые env vars перечислены в `.env.example` и `DEPLOYMENT.md`, значений в Git нет.
- Перед публичным запуском: юридическая проверка РБ, privacy/terms/provider costs/licenses, real-device QA, backup/restore, MFA.

## Последние проверки

- `npm run lint` — 2026-12-06, exit 0.
- `npm run typecheck` — 2026-12-06, exit 0.
- `uv run ruff check .` — 2026-12-06, exit 0.
- `uv run pytest` — 2026-12-06, exit 0, 7 passed; 1 upstream deprecation warning.
- `npm test` — 2026-12-06, exit 0, 1 passed.
- После Auth: `npm test` — 2026-12-06, exit 0, 4 passed в 2 файлах.
- `npm run build` — 2026-12-06, exit 0, PWA build generated.
- `npm audit --omit=dev` — 2026-12-06, exit 0, 0 vulnerabilities.
- Desktop browser smoke — 2026-12-06, интерфейс загрузился; исправлена обрезка при низком viewport. Mobile/TG real device не проверялись.

## Данные и Git

- Миграции не применялись ни в одной среде; пользовательских данных нет. Локальная попытка заблокирована неработающим Docker daemon/недостатком системных прав.
- Remote изначально был пуст. Foundation сохранён в `origin/codex/foundation`; production/user data отсутствуют.
- Перед продолжением проверить `git status --short --branch` и `git log -2 --oneline`; не работать напрямую в `main`.
