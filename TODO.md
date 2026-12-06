# SHMOT. — backlog

## P0 — текущий foundation

- [x] **FND-001** Проверить remote/ветки и сохранить полное ТЗ. Критерий: repository state зафиксирован; `PROJECT_SPEC.md` побайтно соответствует источнику.
- [x] **FND-002** Создать запускаемый Web/API scaffold и lock-файлы. Критерий: lint/typecheck/backend tests проходят.
- [x] **FND-003** Начальная schema/RLS/storage migration. Файл: `supabase/migrations/20261206190000_initial_foundation.sql`.
- [ ] **FND-004** Проверить migration на локальном/test Supabase. BLOCKED: Supabase CLI 2.105.0 установлен, Docker Desktop daemon не запускается из текущей среды без системных прав. Критерий: apply с нуля; RLS tests anonymous/user/seller/attacker/admin; Storage isolation; результат в `docs/TESTING.md`.
- [x] **FND-005** Проверить dependency audit. Runtime: 0; dev-only: 4 moderate через Workbox/`glob`, зафиксированы как upstream blocker. Не применять ломающее `audit fix --force`; повторять после релиза совместимых пакетов.

## P0 — идентичность

- [ ] **AUTH-001** Supabase email Auth UI и общий profile bootstrap — CODE COMPLETE / INTEGRATION BLOCKED. Критерий для DONE: применить обе migrations в test Supabase и пройти signup/confirm/login/reset/profile RLS сценарий.
- [ ] **AUTH-002** Durable Telegram replay store + account resolution transaction. Replay CODE COMPLETE / DB INTEGRATION BLOCKED; account resolution TODO. Нельзя выдавать сессию до полного выполнения и тестов.
- [ ] **AUTH-003** Безопасная backend session и подтверждённое связывание Web↔Telegram; тест конфликтов.
- [ ] **AUTH-004** Role matrix, bootstrap owner CLI и MFA plan.

## P0 — публикация и модерация

- [ ] **PUB-001** DB-backed mobile draft wizard, 1–10 фото, upload progress/retry/idempotency.
- [ ] **MOD-001** Безопасное decode/re-encode, EXIF removal, image limits, quarantine.
- [ ] **MOD-002** Durable worker claim/backoff/dead-letter и ModerationProvider interface.
- [ ] **MOD-003** Fail-closed state transitions и публикация только approved revision/derivatives.

## P1 — продукт

- [ ] **FEED-001** Заменить demo fixtures cursor-based public API и исключить неподходящие статусы.
- [ ] **SHOP-001** Реальные публичные магазины, follow и seller dashboard.
- [ ] **SOC-001** Персистентные favorites/follows/events с privacy limits.
- [ ] **ADMIN-001** Ролевая админка, массовая модерация, audit, reports/appeals.
- [ ] **SEO-001** Выбрать SSR/prerender/metadata gateway и проверить OG без JS.

## P2 — после core MVP

- [ ] **SEARCH-001** Versioned internal embeddings/pgvector/worker; проверить память и лицензию модели.
- [ ] **SEARCH-002** External VisualSearchProvider только после согласованной цены/приватности/условий.
- [ ] **RECO-001** Неплатный ranking с diversity/fairness/cold-start и opt-out.
- [ ] **DEPLOY-001** Test deploy Supabase + Render, budgets, logs, backup/restore drill.

Выполненные пункты не удалять; следующая задача всегда дублируется в `HANDOFF.md` с точными командами.
