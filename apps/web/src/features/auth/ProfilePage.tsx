import { LoaderCircle, LogIn, Settings2, Store } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { getSupabaseClient } from '../../lib/supabase'
import { useAuth } from './useAuth'

type ProfileSummary = {
  username: string
  display_name: string
  bio: string | null
}

export function ProfilePage() {
  const { configured, loading, session, signOut } = useAuth()
  const [profileResult, setProfileResult] = useState<{ userId: string; profile: ProfileSummary | null } | null>(null)
  const profile = session && profileResult?.userId === session.user.id ? profileResult.profile : null
  const profileLoading = Boolean(session && profileResult?.userId !== session.user.id)

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase || !session) return

    let active = true
    const userId = session.user.id
    void supabase
      .from('profiles')
      .select('username, display_name, bio')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return
        setProfileResult({ userId, profile: data as ProfileSummary | null })
      })

    return () => { active = false }
  }, [session])

  if (!configured) {
    return <ProfileState title="Профиль ещё не подключён" description="Supabase Auth и БД не настроены в этом окружении. Demo-лента работает отдельно и не создаёт локальную псевдобазу." />
  }

  if (loading) {
    return <ProfileState title="Проверяем сессию" description="Безопасно восстанавливаем подтверждённый аккаунт." loading />
  }

  if (!session) {
    return (
      <ProfileState title="Войдите в SHMOT." description="Сохраняйте вещи, подписывайтесь на магазины и публикуйте объявления с одного аккаунта в Web и Telegram.">
        <Link className="contact-button" to="/auth"><LogIn size={18} />Войти или зарегистрироваться</Link>
      </ProfileState>
    )
  }

  return (
    <section className="profile-page">
      <div className="profile-hero">
        <span className="profile-avatar">{(profile?.display_name || session.user.email || 'S').slice(0, 1).toUpperCase()}</span>
        <div>
          <p className="eyebrow">Подтверждённый аккаунт</p>
          <h1>{profileLoading ? 'Загрузка…' : profile?.display_name || 'Новый пользователь'}</h1>
          <p>{profile ? `@${profile.username}` : session.user.email}</p>
        </div>
      </div>

      <div className="profile-grid">
        <article><Store size={20} /><strong>Мой магазин</strong><p>Объявления и seller dashboard появятся после подключения публикаций.</p></article>
        <article><Settings2 size={20} /><strong>Настройки</strong><p>Email не отображается публично. Telegram будет привязываться только с подтверждением обеих сессий.</p></article>
      </div>

      <button className="profile-signout" type="button" onClick={() => void signOut()}>Выйти на этом устройстве</button>
    </section>
  )
}

function ProfileState({ title, description, loading, children }: { title: string; description: string; loading?: boolean; children?: ReactNode }) {
  return (
    <section className="profile-state">
      {loading && <LoaderCircle className="spin" size={24} />}
      <p className="eyebrow">Профиль</p>
      <h1>{title}</h1>
      <p>{description}</p>
      {children}
    </section>
  )
}
