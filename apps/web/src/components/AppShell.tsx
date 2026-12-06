import { Heart, Home, Plus, Search, UserRound } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { subscribeTelegramBackButton } from '../lib/telegram'

const navItems = [
  { to: '/', label: 'Главная', icon: Home, end: true },
  { to: '/search', label: 'Поиск', icon: Search },
  { to: '/sell', label: 'Добавить', icon: Plus, primary: true },
  { to: '/favorites', label: 'Избранное', icon: Heart },
  { to: '/profile', label: 'Профиль', icon: UserRound },
]

export function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => subscribeTelegramBackButton(location.pathname !== '/', () => navigate(-1)), [location.pathname, navigate])

  return (
    <div className="app-shell">
      <aside className="desktop-rail" aria-label="Основная навигация">
        <NavLink className="wordmark" to="/" aria-label="SHMOT., на главную">
          SHMOT<span>.</span>
        </NavLink>
        <nav className="desktop-nav">
          {navItems.map(({ to, label, icon: Icon, end, primary }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}${primary ? ' nav-link--primary' : ''}`}>
              <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <p className="rail-caption">Беларусь · BYN<br />Закрытая разработка</p>
      </aside>

      <main className="main-stage">
        <Outlet />
      </main>

      <nav className="mobile-nav" aria-label="Основная навигация">
        {navItems.map(({ to, label, icon: Icon, end, primary }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `mobile-nav__link${isActive ? ' is-active' : ''}${primary ? ' mobile-nav__link--primary' : ''}`}>
            <span className="mobile-nav__icon"><Icon size={primary ? 23 : 21} strokeWidth={1.8} aria-hidden="true" /></span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

