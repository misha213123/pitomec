# Модель угроз и правила безопасности

## Активы

Аккаунты и связи identity, приватные draft/quarantine фото, опубликованные listings, роли, moderation/audit, bot/service tokens, пользовательские события и временные фото поиска.

## Границы доверия

- Browser/Telegram WebView полностью недоверенный.
- Telegram `initDataUnsafe`, user ID, role/status и file MIME от клиента недоверенные.
- Backend с service role — привилегированная граница; каждый запрос проверяет субъект и объект.
- Внешние moderation/search providers могут ошибаться/быть недоступны и получают минимум данных.

## Ключевые угрозы и меры

- **Account takeover / forged Telegram:** HMAC официальным алгоритмом, короткий max age, канонический SHA-256 fingerprint и durable one-time consume, подтверждённое linking, отзыв сессий. Raw initData не хранится.
- **IDOR/role escalation:** UUID не является авторизацией; RLS + backend ownership/role checks; client не пишет roles/published.
- **Модерационный обход:** immutable revisions, все фото/текст, quarantine private, fail closed, result bound to revision/hash.
- **Злонамеренные изображения:** лимиты bytes/dimensions, real format decode, decompression-bomb guard, re-encode, EXIF/GPS removal, no original public access.
- **XSS/unsafe contacts:** escaping, allowlist URL schemes/domains, CSP, no `javascript:`/open redirect.
- **Secret leakage:** `.env` ignored, no tokens in frontend/logs/URLs, secret scan in CI before production.
- **Queue abuse/cost:** idempotency, rate limits, per-user/global budgets, backoff/dead-letter/circuit breaker.
- **Privacy:** data minimization, aggregate analytics, search image TTL, no training/publication without consent.

## Fail-closed правила

- Нет provider/timeout/budget/unknown → не публиковать.
- Устаревший moderation result → не применять к новой revision.
- Нет устойчивого replay store → Telegram endpoint не выдаёт сессию.
- Нет проверенного RLS → не включать прямой доступ клиента к чувствительным таблицам.

## До публичного запуска обязательно

- Threat-model review, dependency/secret scan, RLS integration tests, rate limits, CSP/CORS, session revocation.
- MFA admin, protected bootstrap owner, audit immutability and recovery procedure.
- Backup/restore drill, provider privacy/terms, legal review for Belarus and minors.
- Настоящие Android/iOS Telegram tests. Непройденное блокирует публичный запуск.
