# Тестирование

## Автоматические команды

```powershell
npm run lint
npm run typecheck
npm test
npm run build

Set-Location services/api
uv run ruff check .
uv run pytest
```

Последний запуск 2026-12-06:

- Web lint — PASS.
- Web typecheck — PASS.
- Backend Ruff — PASS.
- Backend pytest — PASS, 4 tests; есть upstream Starlette/httpx deprecation warning.
- Web unit tests — PASS, 4 tests в 2 файлах (demo integrity + Supabase config validation).
- Web production build — PASS; PWA generated 6 precache entries.
- `npm audit --omit=dev` — PASS, 0 runtime vulnerabilities.
- Полный npm audit — 4 moderate dev-only advisory в `vite-plugin-pwa`/Workbox build chain. `audit fix --force` требует несовместимый downgrade и не применялся.

Backend tests (7) покрывают health, fail-closed unconfigured route, валидную подпись Telegram, подмену payload, истёкший `auth_date`, устойчивый к порядку параметров fingerprint и duplicate replay. PostgreSQL RPC, linking и session интеграционно не проверены.

Auth integration не запускалась без test Supabase. Обязательные сценарии после разблокировки: signup с/без email confirmation, trigger profile/role, login, reload session, local sign-out, reset link, update password, запрет чтения чужих приватных данных и отсутствие service role в browser bundle.

## Следующая обязательная проверка БД

Для `FND-004` поднять локальный/test Supabase и доказать:

1. Migration применяется с нуля.
2. Anonymous читает только published listing/revision.
3. Seller не может менять чужой listing, назначить себе role или `published`.
4. Владелец видит черновик, другой user — нет.
5. Quarantine upload/read ограничены `auth.uid()` prefix.
6. User не может загрузить объект в `published`.
7. Service workflow атомарно назначает только approved revision.

Попытка 2026-12-06: Supabase CLI `2.105.0` и Docker CLI `29.8.2` найдены; Docker Desktop daemon не стартовал из текущей среды, служба требует системных прав. Migration не применялась, статус `BLOCKED`.

## Ручной Web checklist

- 360×800, 390×844, 430×932: нет horizontal overflow, навигация доступна.
- Desktop ≥1280: rail, центральная карточка и контекстные действия не перекрываются.
- Swipe вверх/вниз, отмена жеста, wheel debounce, Arrow/Page keys.
- Item open/back сохраняет понятный контекст; focus видим.
- `prefers-reduced-motion: reduce`: без spring/drag и принудительного ожидания.
- Offline/install/update PWA не кеширует `/api` и `/admin`.

## Обязательный реальный Telegram checklist перед бетой

Android и iOS отдельно: ready/expand, safe areas, BackButton, keyboard, выбор нескольких фото/камера, HEIC fallback, auth/replay, закрытие/возврат к draft, deep link item/shop, share fallback, haptics, медленная сеть. До такого прогона статус всегда `NOT VERIFIED`.
