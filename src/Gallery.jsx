import React, { useState, useEffect, useRef, useCallback } from 'react'
import './Gallery.css'
import Nav1 from './Nav1'
import Footer from './Footer'

/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const allImages = [
  { src: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143', alt: 'Margherita Pizza',     category: 'Pizza',    tall: false },
  { src: 'https://images.unsplash.com/photo-1513104890138-7c749659a591', alt: 'Farmhouse Pizza',      category: 'Pizza',    tall: true  },
  { src: 'https://images.unsplash.com/photo-1594007654729-407eedc4be65', alt: 'Cheese Burst Pizza',    category: 'Pizza',    tall: false },
  { src: 'https://images.unsplash.com/photo-1628840042765-356cda07504e', alt: 'Pepperoni Pizza',      category: 'Pizza',    tall: true  },
  { src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38', alt: 'BBQ Chicken Pizza',    category: 'Pizza',    tall: false },
  { src: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47', alt: 'Double Cheese Veggie', category: 'Pizza',    tall: false },
  { src: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212', alt: 'Chicken Tikka Pizza',  category: 'Pizza',    tall: true  },
  { src: 'https://images.unsplash.com/photo-1552539618-7eec9b4d1796', alt: 'Mexican Green Wave',   category: 'Pizza',    tall: false },
  { src: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4', alt: 'Restaurant Ambience',  category: 'Ambience', tall: true  },
  { src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5', alt: 'Cozy Dining Area',      category: 'Ambience', tall: false },
  { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0', alt: 'Fine Dining Setup',   category: 'Ambience', tall: false },
  { src: 'https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f', alt: 'Chef at Work',        category: 'Kitchen',  tall: true  },
  { src: 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543', alt: 'Fresh Ingredients',   category: 'Kitchen',  tall: false },
  { src: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e', alt: 'Loaded Supreme Pizza', category: 'Pizza',    tall: false },
  { src: 'https://images.unsplash.com/photo-1600628421055-4d30de868b8f', alt: 'Wood-Fired Oven',     category: 'Kitchen',  tall: true  },
]

const CATEGORIES = ['All', 'Pizza', 'Ambience', 'Kitchen']

/* ══════════════════════════════════════════
   CUSTOM HOOKS  (useState + useEffect only)
══════════════════════════════════════════ */

/**
 * useScrollReveal — adds .visible to .reveal elements via IntersectionObserver
 */
function useScrollReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-scale, .reveal-left')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) }
      }),
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [dep])
}

/**
 * useGridEntrance — staggered card mount animation
 * Returns a Set of entered indices; re-fires when cardCount changes
 */
function useGridEntrance(cardCount) {
  const [entered, setEntered] = useState(new Set())

  useEffect(() => {
    setEntered(new Set())
    const timers = Array.from({ length: cardCount }, (_, i) =>
      setTimeout(() => {
        setEntered((prev) => new Set([...prev, i]))
      }, 50 + i * 65)
    )
    return () => timers.forEach(clearTimeout)
  }, [cardCount])

  return entered
}

/**
 * useParallax — tracks scrollY for hero bg
 */
function useParallax(factor = 0.2) {
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    const fn = () => setOffset(window.scrollY * factor)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [factor])
  return offset
}

/**
 * useLightboxKeyboard — arrow + ESC navigation
 */
function useLightboxKeyboard(isOpen, onPrev, onNext, onClose) {
  useEffect(() => {
    if (!isOpen) return
    const handler = (e) => {
      if (e.key === 'ArrowLeft')  onPrev()
      if (e.key === 'ArrowRight') onNext()
      if (e.key === 'Escape')     onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onPrev, onNext, onClose])
}

/**
 * useBodyScrollLock — prevents background scroll when lightbox open
 */
function useBodyScrollLock(locked) {
  useEffect(() => {
    document.body.style.overflow = locked ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [locked])
}

/**
 * useCountUp — animated number for hero stats
 */
function useCountUp(target, delay = 0) {
  const [value, setValue] = useState(0)
  const [started, setStarted] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started) setStarted(true)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [started])

  useEffect(() => {
    if (!started) return
    const t = setTimeout(() => {
      const t0 = performance.now()
      const tick = (now) => {
        const p = Math.min((now - t0) / 1400, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        setValue(Math.floor(eased * target))
        if (p < 1) requestAnimationFrame(tick)
        else setValue(target)
      }
      requestAnimationFrame(tick)
    }, delay)
    return () => clearTimeout(t)
  }, [started, target, delay])

  return { ref, value }
}

/* ══════════════════════════════════════════
   GALLERY ITEM COMPONENT
══════════════════════════════════════════ */
function GalleryItem({ img, index, isEntered, onClick }) {
  const [hovered, setHovered] = useState(false)
  const [imgLoaded, setImgLoaded] = useState(false)

  return (
    <div
      className={`gallery-item ${img.tall ? 'tall' : ''} ${isEntered ? 'item-entered' : ''} ${imgLoaded ? 'img-loaded' : ''}`}
      style={{ '--item-i': index }}
      onClick={() => onClick(index)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Skeleton shimmer while loading */}
      {!imgLoaded && <div className="img-skeleton" />}

      <img
        src={`${img.src}?w=700&q=85`}
        alt={img.alt}
        loading="lazy"
        onLoad={() => setImgLoaded(true)}
        style={{ opacity: imgLoaded ? 1 : 0 }}
      />

      {/* Hover overlay */}
      <div className={`gallery-overlay ${hovered ? 'overlay-visible' : ''}`}>
        <div className={`overlay-icon-wrap ${hovered ? 'icon-pop' : ''}`}>
          <span className="overlay-icon">🔍</span>
        </div>
        <span className="overlay-label">{img.alt}</span>
        <span className="overlay-cat">{img.category}</span>
      </div>

      {/* Category corner tag */}
      <span className="item-cat-tag">{img.category}</span>
    </div>
  )
}

/* ══════════════════════════════════════════
   LIGHTBOX COMPONENT
══════════════════════════════════════════ */
function Lightbox({ images, index, onClose, onPrev, onNext }) {
  const [imgVisible, setImgVisible] = useState(false)
  const [prevIndex, setPrevIndex] = useState(index)
  const [direction, setDirection] = useState('') // 'left' | 'right'

  // Fade image on each index change
  useEffect(() => {
    setImgVisible(false)
    const t = setTimeout(() => {
      setImgVisible(true)
      setPrevIndex(index)
    }, 80)
    return () => clearTimeout(t)
  }, [index])

  const handlePrev = useCallback(() => {
    setDirection('left')
    onPrev()
  }, [onPrev])

  const handleNext = useCallback(() => {
    setDirection('right')
    onNext()
  }, [onNext])

  useLightboxKeyboard(true, handlePrev, handleNext, onClose)
  useBodyScrollLock(true)

  const img = images[index]

  return (
    <div
      className="lb-backdrop"
      onClick={(e) => e.target.classList.contains('lb-backdrop') && onClose()}
    >
      {/* Close */}
      <button className="lb-close" onClick={onClose} aria-label="Close">✕</button>

      {/* Counter */}
      <div className="lb-counter">{index + 1} / {images.length}</div>

      {/* Prev arrow */}
      <button className="lb-arrow lb-prev" onClick={handlePrev} aria-label="Previous">
        <span>‹</span>
      </button>

      {/* Image */}
      <div className="lb-stage">
        <div className={`lb-img-wrap ${imgVisible ? 'lb-img-in' : 'lb-img-out'} lb-dir-${direction}`}>
          <img
            src={`${img.src}?w=1400&q=92`}
            alt={img.alt}
            key={index}
          />
        </div>
        <div className="lb-caption">
          <span className="lb-title">{img.alt}</span>
          <span className="lb-cat-pill">{img.category}</span>
        </div>
      </div>

      {/* Next arrow */}
      <button className="lb-arrow lb-next" onClick={handleNext} aria-label="Next">
        <span>›</span>
      </button>

      {/* Thumbnail strip */}
      <div className="lb-thumbs">
        {images.map((im, i) => (
          <button
            key={i}
            className={`lb-thumb ${i === index ? 'thumb-active' : ''}`}
            onClick={() => { setDirection(i > index ? 'right' : 'left'); onNext(); }}
            aria-label={im.alt}
            style={{ backgroundImage: `url(${im.src}?w=100&q=60)` }}
          />
        ))}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════
   STAT PILL with animated count-up
══════════════════════════════════════════ */
function StatPill({ emoji, target, label, delay = 0 }) {
  const { ref, value } = useCountUp(target, delay)
  return (
    <span className="gallery-stat" ref={ref}>
      {emoji} {value} {label}
    </span>
  )
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
function Gallery({ cartCount }) {
  const [activeFilter, setActiveFilter] = useState('All')
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [headerVisible, setHeaderVisible] = useState(false)
  const [filterFlash, setFilterFlash] = useState(false)

  const parallaxOffset = useParallax(0.2)

  // Hero entrance on mount
  useEffect(() => {
    const t = setTimeout(() => setHeaderVisible(true), 80)
    return () => clearTimeout(t)
  }, [])

  const filtered = activeFilter === 'All'
    ? allImages
    : allImages.filter((img) => img.category === activeFilter)

  // Staggered card entrance — re-fires on filter change
  const enteredCards = useGridEntrance(filtered.length)
  useScrollReveal(activeFilter)

  const openLightbox  = useCallback((index) => setLightboxIndex(index), [])
  const closeLightbox = useCallback(() => setLightboxIndex(null), [])
  const prevImage     = useCallback(() => setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length), [filtered.length])
  const nextImage     = useCallback(() => setLightboxIndex((i) => (i + 1) % filtered.length), [filtered.length])

  const handleFilterChange = (cat) => {
    setActiveFilter(cat)
    setFilterFlash(true)
    setTimeout(() => setFilterFlash(false), 380)
  }

  return (
    <div className="gallery-root">
      <Nav1 cartCount={cartCount} />

      {/* ════════════════════════
          HERO
      ════════════════════════ */}
      <section className="gallery-hero">
        <div
          className="gh-bg"
          style={{ transform: `translateY(${parallaxOffset}px)` }}
          aria-hidden="true"
        />
        <div className="gh-gradient" aria-hidden="true" />

        <div className={`gh-content ${headerVisible ? 'hero-in' : ''}`}>
          <span className="gh-badge">
            <span className="gh-dot" />
            PizzaZone Collection
          </span>

          <h1 className="gh-title">
            <span className="ght-1">Our</span>
            <span className="ght-2">Gallery</span>
          </h1>

          <p className="gh-sub">
            A feast for the eyes, before the feast itself 🍕
          </p>

          {/* Animated stat pills */}
          <div className="gh-stats">
            <StatPill emoji="📸" target={allImages.length} label="Photos"  delay={200} />
            <StatPill emoji="🍕" target={allImages.filter(i => i.category === 'Pizza').length}   label="Pizzas"   delay={350} />
            <StatPill emoji="🏠" target={allImages.filter(i => i.category === 'Ambience').length} label="Ambience" delay={500} />
            <StatPill emoji="👨‍🍳" target={allImages.filter(i => i.category === 'Kitchen').length}  label="Kitchen"  delay={650} />
          </div>
        </div>
      </section>

      {/* ════════════════════════
          FILTER BAR
      ════════════════════════ */}
      <div className="gallery-filter-bar reveal">
        {CATEGORIES.map((cat) => {
          const count = cat === 'All'
            ? allImages.length
            : allImages.filter((i) => i.category === cat).length
          return (
            <button
              key={cat}
              className={`gf-btn ${activeFilter === cat ? 'gf-active' : ''}`}
              onClick={() => handleFilterChange(cat)}
            >
              {cat === 'All' ? '🌟' : cat === 'Pizza' ? '🍕' : cat === 'Ambience' ? '🏠' : '👨‍🍳'}
              &nbsp;{cat}
              <span className="gf-count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* ════════════════════════
          MASONRY GRID
      ════════════════════════ */}
      <section className={`gallery-grid ${filterFlash ? 'grid-flash' : ''}`}>
        {filtered.map((img, i) => (
          <GalleryItem
            key={`${img.src}-${activeFilter}`}
            img={img}
            index={i}
            isEntered={enteredCards.has(i)}
            onClick={openLightbox}
          />
        ))}
      </section>

      {/* ════════════════════════
          LIGHTBOX
      ════════════════════════ */}
      {lightboxIndex !== null && (
        <Lightbox
          images={filtered}
          index={lightboxIndex}
          onClose={closeLightbox}
          onPrev={prevImage}
          onNext={nextImage}
        />
      )}

      <Footer />
    </div>
  )
}

export default Gallery