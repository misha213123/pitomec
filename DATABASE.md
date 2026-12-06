# База данных SHMOT.

Источник истины — версионируемые SQL-файлы в `supabase/migrations`:

- `20261206190000_initial_foundation.sql` — core schema/RLS/Storage.
- `20261206223500_auth_profile_bootstrap.sql` — trigger/backfill минимального профиля и роли для `auth.users`.
- `20261206224500_telegram_replay_protection.sql` — закрытое хранилище fingerprint и service-role RPC для consume/purge.

## Начальная модель

- Аккаунт: `auth.users` → `profiles` → `user_roles` / `external_identities`.
- Продавец: `profiles` → `shops` → `listings` → `listing_revisions` → `listing_images`.
- Социальные действия: `favorites`, `follows`.
- Модерация: `moderation_jobs`, `moderation_results`, `admin_audit_logs`.
- Справочники: `cities`, `categories` с безопасным начальным seed.

`listings.status` описывает жизненный цикл, а публичный контент указывает на конкретный неизменяемый `published_revision_id`. Новая редакция не заменяет опубликованную до отдельного решения модерации.

Profile bootstrap генерирует технический username `user_<24 hex>` и берёт только ограниченное до 80 символов `display_name` из metadata. Email и другие Auth-поля не копируются в `profiles`. Пользователь позже сможет выбрать публичный username через отдельный проверяемый flow.

Telegram replay store хранит только SHA-256 канонизированного подписанного payload, Telegram numeric ID, auth/consume/expiry timestamps. Raw `initData`, имя и username не сохраняются. RLS включён без клиентских policies; RPC доступен только `service_role`. Просроченные записи удаляются ограниченными batch-вызовами `purge_expired_telegram_auth_replays`.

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
