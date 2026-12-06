# База данных SHMOT.

Источник истины — версионируемые SQL-файлы в `supabase/migrations`. Первая migration: `20261206190000_initial_foundation.sql`.

## Начальная модель

- Аккаунт: `auth.users` → `profiles` → `user_roles` / `external_identities`.
- Продавец: `profiles` → `shops` → `listings` → `listing_revisions` → `listing_images`.
- Социальные действия: `favorites`, `follows`.
- Модерация: `moderation_jobs`, `moderation_results`, `admin_audit_logs`.
- Справочники: `cities`, `categories` с безопасным начальным seed.

`listings.status` описывает жизненный цикл, а публичный контент указывает на конкретный неизменяемый `published_revision_id`. Новая редакция не заменяет опубликованную до отдельного решения модерации.

Цена хранится целым числом `price_minor` (копейки), валюта ограничена `BYN`. Время — `timestamptz`/UTC.

## RLS

- Аноним видит активные справочники, публичные профили/магазины и только `published` listing с назначенной published revision.
- Владелец видит свои объявления/ревизии, но клиентская update-policy не разрешает самоназначить `published`.
- Роли нельзя вставлять/обновлять клиентом.
- External identities доступны только владельцу для чтения; запись выполняет backend.
- Moderation results доступны персоналу; audit — owner.

RLS — дополнительная граница. Backend с service role всё равно обязан проверять субъект, объект, роль, статус и версию.

## Storage

- `quarantine` — исходные пользовательские файлы, private.
- `drafts` — обработанные черновики, private.
- `search` — временные фото визуального поиска, private + будущий TTL.
- `published` — только одобренные derivatives; загружать может backend/worker.

Текущая migration разрешает пользователю upload/read/delete только в `quarantine/<auth.uid()>/...`. Политики worker/published обеспечиваются service role и ещё требуют интеграционного теста.

## Безопасное применение

1. Поднять локальный Supabase или отдельный test project.
2. Применить migration и прогнать role-based SQL tests.
3. Проверить Storage upload и невозможность чужого чтения.
4. Только после этого применить в production через контролируемый deploy.

Никогда не использовать `supabase db reset` для production. Backup/restore ещё не настроены и отмечены BLOCKED до выбора тарифа Supabase.

