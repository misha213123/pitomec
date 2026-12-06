# Статус проекта SHMOT.

Обновлено: 2026-12-06. Статусы означают только проверенный факт.

## Этап 0 — DONE

- DONE: удалённый репозиторий проверен и оказался пустым; создана рабочая ветка `codex/foundation`.
- DONE: исходное ТЗ сохранено без изменений в `PROJECT_SPEC.md`; SHA-256 совпал с приложенным файлом.
- DONE: созданы обязательные документы архитектуры, БД, дизайна, безопасности, тестов и передачи.
- DONE: foundation commit `a46423c` создан; ветка `codex/foundation` отправлена в `origin` и tracking проверен.
- BLOCKED: визуальный референс не приложен; нужна будущая сверка с владельцем.

## Этап 1 — IN PROGRESS

- DONE: React/TypeScript/Vite scaffold, маршруты, TanStack Query, Motion, PWA plugin.
- DONE: responsive mobile/desktop demo feed, vertical swipe/keyboard/wheel, лайк в памяти только для demo, item transition, reduced-motion.
- DONE: Telegram UI adapter (`ready`, `expand`, BackButton) с browser fallback.
- DONE: conditional Supabase email Auth UI: вход, регистрация, reset/update password, session restore/sign-out, profile states.
- DONE: новая migration для атомарного profile/role bootstrap без копирования email в публичный профиль.
- DONE: FastAPI health/readiness и Telegram `initData` HMAC/age validation с тестами. Сессии не выдаются.
- DONE: code-level Telegram replay protection: order-independent fingerprint, PostgreSQL service-role consume/purge RPC, fail-closed 503, duplicate tests.
- DONE: начальная SQL migration: UUID/FK/checks/indexes, listing revisions, moderation jobs, RLS, storage buckets.
- BLOCKED: migration на реальном локальном/test Supabase. CLI 2.105.0 найден, но Docker daemon недоступен без системных прав.
- NOT VERIFIED: email Auth и profile bootstrap на реальном test Supabase; Docker daemon недоступен.
- NOT VERIFIED: replay migration/RPC на PostgreSQL; Docker daemon недоступен.
- TODO: Telegram account resolution/linking/session и реальные product data queries.
- TODO: worker и fail-closed moderation provider.

## Этапы 2–7 — TODO

Реальная лента/магазины/избранное, мобильная публикация, модерация, админка, рекомендации, визуальный поиск, notifications, SEO/OG, deployment и закрытая бета пока не реализованы. UI placeholders не считаются функциями.

## Последние проверки

- `npm run typecheck` — PASS, 2026-12-06.
- `npm run lint` — PASS, 2026-12-06.
- `uv run ruff check .` — PASS, 2026-12-06.
- `uv run pytest` — PASS: 4 tests, 1 upstream deprecation warning, 2026-12-06.
- `npm test` — PASS: 1 test, 2026-12-06.
- После Auth: `npm test` — PASS: 4 tests в 2 файлах, 2026-12-06.
- `npm run build` — PASS: Vite production + PWA service worker, 2026-12-06.
- `npm audit --omit=dev` — PASS: 0 runtime vulnerabilities, 2026-12-06.
- Полный `npm audit` — 4 moderate dev-only advisory в цепочке `vite-plugin-pwa` → Workbox → `glob`; безопасного совместимого fix без breaking downgrade нет.
- Desktop UI smoke — PASS после исправления layout для низкого viewport; mobile/Telegram real device NOT VERIFIED.
