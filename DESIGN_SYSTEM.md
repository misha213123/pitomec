# Дизайн-система SHMOT.

## Референс

Исходное изображение в текущей задаче не было приложено. Использовано только текстовое описание из ТЗ: тёмный premium streetwear/editorial интерфейс, крупная вещь, графитовые и тёплые бежевые оттенки, минимум шума. До визуальной фиксации владельцем считать направление рабочим.

## Токены

| Роль | Значение |
|---|---|
| Background | `#151513` |
| Deep background | `#10100f` |
| Surface | `#201f1d` |
| Raised surface | `#292824` |
| Main text | `#f1efea` |
| Secondary text | `#a7a49f` |
| Light accent | `#d8d3cb` |
| Divider | `#363431` |

Основная кириллица: Manrope; display: Unbounded. Сейчас шрифты загружаются из Google Fonts; перед production их нужно self-host с сохранением лицензий, CSP и fallback.

## Компоненты

- Крупная карточка вещи — главный визуальный объект, не сетка мелких товаров.
- Mobile: нижняя навигация, safe areas, контролы одной рукой.
- Desktop: собственный rail, центральная карточка и отдельный контекст действий.
- Иконки: единый outline-набор; случайные emoji не используются.
- Loading/error/empty states должны быть явными и не показывать фальшивые данные.

## Motion

- Вертикальная карточка следует за жестом и возвращается spring-анимацией при отмене.
- Desktop: Arrow/Page keys, wheel с debounce и явная кнопка следующей вещи.
- Переход feed → item использует shared layout для artwork.
- `prefers-reduced-motion` отключает gesture drag и сокращает переходы до fade/instant.
- В одном жесте нельзя смешивать галерею ракурсов и переход к следующей вещи.

Текущие artwork — синтетические SVG-силуэты с маркировкой `DEMO · SYNTHETIC`, не реальные объявления. Production fixtures не должны попадать в API/БД.

## Accessibility

Минимум: keyboard navigation, видимый focus, подписи icon buttons, контраст, 360 px без горизонтального overflow, reduced motion. До беты обязательны Lighthouse/axe, screen reader smoke test и проверка увеличенного текста.

