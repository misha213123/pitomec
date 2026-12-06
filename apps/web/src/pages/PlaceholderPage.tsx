import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

type PlaceholderPageProps = {
  eyebrow: string
  title: string
  description: string
}

export function PlaceholderPage({ eyebrow, title, description }: PlaceholderPageProps) {
  const navigate = useNavigate()

  return (
    <section className="placeholder-page">
      <button className="icon-button placeholder-page__back" type="button" onClick={() => navigate(-1)} aria-label="Назад">
        <ArrowLeft size={20} />
      </button>
      <div className="placeholder-page__copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <span className="status-chip">В разработке · без ложных данных</span>
      </div>
    </section>
  )
}

