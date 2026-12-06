import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, Heart, MessageCircle, MoreHorizontal, Share2, SlidersHorizontal } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { WheelEvent } from 'react'
import { Link } from 'react-router-dom'
import { GarmentArtwork } from './GarmentArtwork'
import { demoListings } from './demoListings'

const tabs = ['Для тебя', 'Подписки', 'Новинки'] as const

export function FeedPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>('Для тебя')
  const [index, setIndex] = useState(0)
  const [liked, setLiked] = useState<Set<string>>(new Set())
  const reducedMotion = useReducedMotion()
  const wheelLocked = useRef(false)
  const listing = demoListings[index]

  const move = useCallback((direction: 1 | -1) => {
    setIndex((current) => (current + direction + demoListings.length) % demoListings.length)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowDown' || event.key === 'PageDown') move(1)
      if (event.key === 'ArrowUp' || event.key === 'PageUp') move(-1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [move])

  const handleWheel = (event: WheelEvent) => {
    if (Math.abs(event.deltaY) < 30 || wheelLocked.current) return
    wheelLocked.current = true
    move(event.deltaY > 0 ? 1 : -1)
    window.setTimeout(() => { wheelLocked.current = false }, reducedMotion ? 200 : 650)
  }

  const toggleLike = () => {
    setLiked((current) => {
      const next = new Set(current)
      if (next.has(listing.id)) next.delete(listing.id)
      else next.add(listing.id)
      return next
    })
  }

  return (
    <section className="feed-page" onWheel={handleWheel}>
      <header className="feed-header">
        <Link className="mobile-wordmark" to="/">SHMOT<span>.</span></Link>
        <div className="feed-tabs" role="tablist" aria-label="Разделы ленты">
          {tabs.map((tab) => (
            <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? 'is-active' : ''} onClick={() => setActiveTab(tab)}>
              {tab}
            </button>
          ))}
        </div>
        <Link className="icon-button" to="/search" aria-label="Фильтры"><SlidersHorizontal size={19} /></Link>
      </header>

      <div className="feed-canvas">
        <div className="feed-counter" aria-label={`Карточка ${index + 1} из ${demoListings.length}`}>
          <span>{String(index + 1).padStart(2, '0')}</span>
          <i />
          <span>{String(demoListings.length).padStart(2, '0')}</span>
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.article
            key={listing.id}
            className="feed-card"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 80, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -90, scale: 0.97 }}
            transition={{ type: reducedMotion ? 'tween' : 'spring', stiffness: 260, damping: 30 }}
            drag={reducedMotion ? false : 'y'}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.22}
            onDragEnd={(_, info) => {
              if (info.offset.y < -75 || info.velocity.y < -500) move(1)
              if (info.offset.y > 75 || info.velocity.y > 500) move(-1)
            }}
          >
            <Link to={`/item/${listing.id}`} className="feed-card__art-link" aria-label={`Открыть ${listing.title}`}>
              <motion.div layoutId={`listing-art-${listing.id}`} className="feed-card__art">
                <GarmentArtwork listing={listing} />
              </motion.div>
            </Link>

            <motion.div className="feed-card__copy" initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reducedMotion ? 0 : 0.12 }}>
              <div>
                <p className="feed-card__brand">{listing.brand}</p>
                <h1>{listing.title}</h1>
                <p className="feed-card__meta">{listing.size} · {listing.condition} · {listing.city}</p>
              </div>
              <p className="feed-card__price">{listing.price} <span>BYN</span></p>
            </motion.div>
          </motion.article>
        </AnimatePresence>

        <div className="feed-actions" aria-label="Действия с вещью">
          <button type="button" className={`action-button${liked.has(listing.id) ? ' is-liked' : ''}`} onClick={toggleLike} aria-label={liked.has(listing.id) ? 'Убрать из избранного' : 'В избранное'}>
            <Heart size={21} fill={liked.has(listing.id) ? 'currentColor' : 'none'} />
          </button>
          <button type="button" className="action-button" aria-label="Поделиться"><Share2 size={20} /></button>
          <button type="button" className="action-button" aria-label="Ещё"><MoreHorizontal size={21} /></button>
        </div>

        <div className="feed-bottom">
          <Link className="shop-link" to={`/shop/${listing.shop}`}>
            <span className="shop-link__avatar">{listing.shop.slice(0, 1).toUpperCase()}</span>
            <span><small>Магазин</small>{listing.shop}</span>
          </Link>
          <button className="contact-button" type="button"><MessageCircle size={18} />Связаться</button>
        </div>

        <button className="next-button" type="button" onClick={() => move(1)} aria-label="Следующая вещь">
          <ArrowDown size={18} />
          <span>Следующая вещь</span>
        </button>
      </div>
    </section>
  )
}

