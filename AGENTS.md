# SHMOT. — постоянные инструкции разработчику

## Сначала прочитать

1. `HANDOFF.md` — фактический текущий checkpoint и одна следующая задача.
2. `PROJECT_STATUS.md` и `TODO.md` — что реально готово и что запланировано.
3. `PROJECT_SPEC.md` — полное исходное ТЗ; не сокращать требования молча.
4. Релевантные `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `docs/SECURITY.md`.

## Неизменные цели

- Беларусь, русский интерфейс, BYN, локальное отображение `Europe/Minsk`, UTC в БД.
- Одна платформа и одна БД для адаптивного Web, PWA и Telegram Mini App.
- Покупательская лента и полноценная мобильная работа продавца обязательны.
- Публикация изображений только через карантин и fail-closed модерацию.
- Premium fashion UI и анимации самих карточек/изображений с `prefers-reduced-motion`.
- Не выдавать demo, mocks, неподключённые сервисы или планы за production-функции.

## Безопасность и данные

- Никогда не коммитить `.env`, токены, service role, bot token, PII или реальные пользовательские фото.
- Telegram: доверять только оригинальному `initData`, проверенному backend; не доверять `initDataUnsafe` и ID клиента.
- Роли и переходы статусов проверяются backend/БД. Клиент не может назначить роль или `published`.
- Непромодерированные файлы не попадают в публичный bucket. Ошибка провайдера означает `pending_review`, не auto-safe.
- Не выполнять destructive production-операции и не активировать платные ресурсы без прямого согласия владельца.

## Git и checkpoint

- Основная ветка: `main`; работа — в отдельной ветке. Никаких force-push/reset-hard.
- Перед изменениями: `git status --short --branch`, `git log -5 --oneline`, прочитать этот файл и `HANDOFF.md`.
- После небольшой законченной задачи: lint/typecheck/tests/build, просмотр diff, обновление `PROJECT_STATUS.md`, `TODO.md`, `HANDOFF.md`, логический коммит.
- Не заявлять push/PR, пока это не проверено через remote.

## Команды проверки

```powershell
npm install
npm run lint
npm run typecheck
npm test
npm run build

Set-Location services/api
uv sync
uv run ruff check .
uv run pytest
```

Supabase migration проверяется на отдельной локальной/тестовой БД. Никогда не выполнять `db reset` против production.

## Структура

- `apps/web` — React Web/PWA/TG Mini App.
- `services/api` — FastAPI, чувствительные операции, Telegram.
- `supabase/migrations` — единственный источник истины схемы.
- `docs` — решения, тестирование, безопасность и передача.

Если требования меняются, записать решение в `docs/DECISIONS.md` и согласованно обновить спецификацию/статус.

