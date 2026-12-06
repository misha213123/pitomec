import { motion } from 'motion/react'
import { ArrowLeft, Heart, MessageCircle, Share2 } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { GarmentArtwork } from './GarmentArtwork'
import { demoListings } from './demoListings'

export function ItemPage() {
  const { itemId } = useParams()
  const navigate = useNavigate()
  const listing = demoListings.find((item) => item.id === itemId)

  if (!listing) return <Navigate to="/" replace />

  return (
    <section className="item-page">
      <div className="item-page__media">
        <motion.div layoutId={`listing-art-${listing.id}`} className="item-page__art">
          <GarmentArtwork listing={listing} />
        </motion.div>
        <button className="icon-button item-page__back" type="button" onClick={() => navigate(-1)} aria-label="Назад"><ArrowLeft size={20} /></button>
        <button className="icon-button item-page__share" type="button" aria-label="Поделиться"><Share2 size={19} /></button>
      </div>
      <div className="item-page__content">
        <p className="eyebrow">{listing.brand} · демонстрационная карточка</p>
        <div className="item-page__title-row">
          <h1>{listing.title}</h1>
          <p>{listing.price} <span>BYN</span></p>
        </div>
        <div className="item-page__facts">
          <span><small>Размер</small>{listing.size}</span>
          <span><small>Состояние</small>{listing.condition}</span>
          <span><small>Город</small>{listing.city}</span>
        </div>
        <p className="item-page__description">Это синтетическая иллюстрация для проверки композиции и анимаций. Реальные объявления будут появляться только из опубликованных и прошедших модерацию версий в базе данных.</p>
        <div className="item-page__seller"><span>{listing.shop.slice(0, 1).toUpperCase()}</span><div><small>Продавец</small><strong>{listing.shop}</strong></div></div>
        <div className="item-page__cta"><button type="button" className="secondary-button" aria-label="В избранное"><Heart size={20} /></button><button type="button" className="contact-button"><MessageCircle size={18} />Связаться с продавцом</button></div>
      </div>
    </section>
  )
}

