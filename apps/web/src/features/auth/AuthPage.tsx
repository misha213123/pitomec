import { ArrowLeft, CheckCircle2, LoaderCircle } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getSupabaseClient } from '../../lib/supabase'
import { useAuth } from './useAuth'

type AuthMode = 'login' | 'register' | 'reset' | 'update'

const modeCopy: Record<AuthMode, { eyebrow: string; title: string; action: string }> = {
  login: { eyebrow: 'Вход', title: 'Вернуться в SHMOT.', action: 'Войти' },
  register: { eyebrow: 'Регистрация', title: 'Соберите свой гардероб', action: 'Создать аккаунт' },
  reset: { eyebrow: 'Восстановление', title: 'Вернуть доступ', action: 'Отправить ссылку' },
  update: { eyebrow: 'Новый пароль', title: 'Защитить аккаунт', action: 'Сохранить пароль' },
}

export function AuthPage() {
  const [params, setParams] = useSearchParams()
  const requestedMode = params.get('mode')
  const mode: AuthMode = requestedMode === 'register' || requestedMode === 'reset' || requestedMode === 'update' ? requestedMode : 'login'
  const copy = modeCopy[mode]
  const navigate = useNavigate()
  const { configured, session } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const selectMode = (nextMode: AuthMode) => {
    setParams(nextMode === 'login' ? {} : { mode: nextMode })
    setMessage(null)
    setError(null)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const supabase = getSupabaseClient()
    if (!supabase) return

    setPending(true)
    setMessage(null)
    setError(null)

    try {
      if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
        navigate('/profile', { replace: true })
      } else if (mode === 'register') {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        })
        if (authError) throw authError
        if (data.session) navigate('/profile', { replace: true })
        else setMessage('Проверьте почту и подтвердите регистрацию. После подтверждения можно войти.')
      } else if (mode === 'reset') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth?mode=update`,
        })
        if (authError) throw authError
        setMessage('Если аккаунт существует, письмо со ссылкой уже отправлено.')
      } else {
        const { error: authError } = await supabase.auth.updateUser({ password })
        if (authError) throw authError
        setMessage('Пароль изменён. Можно продолжать пользоваться аккаунтом.')
      }
    } catch {
      setError(mode === 'login'
        ? 'Не удалось войти. Проверьте email и пароль.'
        : 'Не удалось выполнить запрос. Проверьте данные и попробуйте ещё раз.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="auth-page">
      <Link className="icon-button auth-page__back" to="/" aria-label="На главную"><ArrowLeft size={20} /></Link>
      <div className="auth-card">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>{copy.title}</h1>

        {!configured ? (
          <div className="auth-notice">
            <strong>Авторизация ещё не подключена</strong>
            <p>Добавьте `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY` в локальный `.env`. Секретный service role в браузер добавлять нельзя.</p>
          </div>
        ) : session && mode !== 'update' ? (
          <div className="auth-notice auth-notice--success">
            <CheckCircle2 size={20} />
            <strong>Вы уже вошли</strong>
            <p>Откройте профиль или вернитесь к ленте.</p>
            <Link className="contact-button" to="/profile">Перейти в профиль</Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && (
              <label>
                <span>Имя</span>
                <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} autoComplete="name" minLength={1} maxLength={80} required />
              </label>
            )}
            {mode !== 'update' && (
              <label>
                <span>Email</span>
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
              </label>
            )}
            {mode !== 'reset' && (
              <label>
                <span>{mode === 'update' ? 'Новый пароль' : 'Пароль'}</span>
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required />
              </label>
            )}

            {error && <p className="form-message form-message--error" role="alert">{error}</p>}
            {message && <p className="form-message form-message--success" role="status">{message}</p>}

            <button className="auth-submit" type="submit" disabled={pending}>
              {pending && <LoaderCircle className="spin" size={17} />}
              {copy.action}
            </button>
          </form>
        )}

        {configured && !session && mode !== 'update' && (
          <div className="auth-switcher">
            <button type="button" className={mode === 'login' ? 'is-active' : ''} onClick={() => selectMode('login')}>Вход</button>
            <button type="button" className={mode === 'register' ? 'is-active' : ''} onClick={() => selectMode('register')}>Регистрация</button>
            <button type="button" className={mode === 'reset' ? 'is-active' : ''} onClick={() => selectMode('reset')}>Забыли пароль?</button>
          </div>
        )}
      </div>
    </section>
  )
}
