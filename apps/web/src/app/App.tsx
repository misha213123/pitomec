import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/AppShell'
import { FeedPage } from '../features/feed/FeedPage'
import { ItemPage } from '../features/feed/ItemPage'
import { PlaceholderPage } from '../pages/PlaceholderPage'

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<FeedPage />} />
        <Route path="item/:itemId" element={<ItemPage />} />
        <Route
          path="search"
          element={
            <PlaceholderPage
              eyebrow="Поиск"
              title="Найти ту самую вещь"
              description="Текстовые фильтры и визуальный поиск будут подключены к общей базе. Внешние провайдеры пока выключены."
            />
          }
        />
        <Route
          path="sell"
          element={
            <PlaceholderPage
              eyebrow="Продать"
              title="Публикация с телефона"
              description="Пошаговая форма, черновики и карантин изображений появятся после подключения схемы хранения и fail-closed модерации."
            />
          }
        />
        <Route
          path="favorites"
          element={
            <PlaceholderPage
              eyebrow="Избранное"
              title="Вещи, к которым хочется вернуться"
              description="Сейчас показан честный каркас: постоянные лайки будут работать только после настройки Supabase Auth и RLS."
            />
          }
        />
        <Route
          path="profile"
          element={
            <PlaceholderPage
              eyebrow="Профиль"
              title="Ваш стиль, магазин и настройки"
              description="Единый аккаунт для Web и Telegram строится вокруг внутреннего UUID и подтверждённых внешних идентичностей."
            />
          }
        />
        <Route path="shop/:username" element={<PlaceholderPage eyebrow="Магазин" title="Страница ресейлера" description="Публичный маршрут готов к подключению данных и серверных Open Graph-метаданных." />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

