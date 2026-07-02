/**
 * Menu.jsx  –  PizzaZone Menu Page (frontend-only, industrial edition)
 *
 * Features:
 *   - Real-time search with debounce (300ms)
 *   - Category filter (All / Veg / Non-Veg)
 *   - Sort by price asc/desc and name
 *   - 3D mouse-tracking tilt on pizza cards (useTilt)
 *   - Staggered card entrance animations (IntersectionObserver)
 *   - Size selector per card before adding to cart
 *   - Star ratings display
 *   - Toast notification on add-to-cart
 *   - Skeleton loading state
 *   - Empty/error states
 *   - Fully accessible (aria labels, keyboard nav)
 */
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import api from './api'
import Nav1 from './Nav1'
import Footer from './Footer'
import './Menu.css'

/* ── Size config ─────────────────────────────────────────────────────────── */
const SIZES = [
  { key: 'Small',  label: 'S',  multiplier: 1.0 },
  { key: 'Medium', label: 'M',  multiplier: 1.35 },
  { key: 'Large',  label: 'L',  multiplier: 1.65 },
]

/* ── Sort options ────────────────────────────────────────────────────────── */
const SORT_OPTIONS = [
  { value: '',       label: 'Sort: Default' },
  { value: 'price',  label: 'Price: Low → High' },
  { value: '-price', label: 'Price: High → Low' },
  { value: 'name',   label: 'Name: A → Z' },
]

/* ── Hooks ───────────────────────────────────────────────────────────────── */
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function useTilt(strength = 10) {
  const ref   = useRef(null)
  const frame = useRef(null)
  const [style, setStyle] = useState({})

  const onMove = useCallback((e) => {
    if (frame.current) cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const el = ref.current; if (!el) return
      const { left, top, width, height } = el.getBoundingClientRect()
      const x = (e.clientX - left) / width  - 0.5
      const y = (e.clientY - top)  / height - 0.5
      setStyle({
        transform: `perspective(800px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) scale(1.04)`,
        transition: 'transform 0.05s linear',
      })
    })
  }, [strength])

  const onLeave = useCallback(() => {
    if (frame.current) cancelAnimationFrame(frame.current)
    setStyle({ transform: '', transition: 'transform 0.4s ease' })
  }, [])

  return { ref, style, onMove, onLeave }
}

function useScrollReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.card-reveal')
    const io  = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('card-visible'); io.unobserve(e.target) } }),
      { threshold: 0.08 }
    )
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [dep])
}

/* ── Stars ───────────────────────────────────────────────────────────────── */
function Stars({ rating }) {
  return (
    <div className="pizza-stars" aria-label={`${rating} out of 5 stars`}>
      {[1,2,3,4,5].map(n => (
        <span key={n} className={n <= Math.round(rating) ? 'star-filled' : 'star-empty'}>★</span>
      ))}
      <span className="star-value">{rating.toFixed(1)}</span>
    </div>
  )
}

/* ── Toast ───────────────────────────────────────────────────────────────── */
function Toast({ toasts }) {
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast-item ${t.leaving ? 'toast-leave' : 'toast-enter'}`}>
          <span className="toast-icon">🍕</span>
          <span className="toast-msg">{t.message}</span>
        </div>
      ))}
    </div>
  )
}

function useToast() {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const addToast = useCallback((message) => {
    const id = ++idRef.current
    setToasts(prev => [...prev, { id, message, leaving: false }])
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t))
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 350)
    }, 2200)
  }, [])

  return { toasts, addToast }
}

/* ── Pizza Card ──────────────────────────────────────────────────────────── */
function PizzaCard({ pizza, onAddToCart, delay = 0 }) {
  const [selectedSize, setSelectedSize] = useState('Medium')
  const [adding, setAdding]             = useState(false)
  const [added,  setAdded]              = useState(false)
  const tilt = useTilt(9)

  const sizeMultiplier = SIZES.find(s => s.key === selectedSize)?.multiplier ?? 1
  const finalPrice     = Math.round(pizza.price * sizeMultiplier)

  const handleAdd = useCallback(async () => {
    if (adding) return
    setAdding(true)
    onAddToCart({ ...pizza, price: finalPrice, size: selectedSize })
    await new Promise(r => setTimeout(r, 300))
    setAdding(false)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }, [adding, pizza, finalPrice, selectedSize, onAddToCart])

  return (
    <article
      className={`pizza-card card-reveal`}
      style={{ '--delay': `${delay}ms` }}
      ref={tilt.ref}
      onMouseMove={tilt.onMove}
      onMouseLeave={tilt.onLeave}
      aria-label={`${pizza.name} – ₹${finalPrice}`}
    >
      {/* Image */}
      <div className="pizza-img-wrap" style={tilt.style}>
        {pizza.is_featured && <span className="pizza-featured-badge">⭐ Featured</span>}
        <span className={`pizza-cat-badge ${pizza.category === 'Veg' ? 'badge-veg' : 'badge-nonveg'}`}>
          {pizza.category === 'Veg' ? '🟢' : '🔴'} {pizza.category}
        </span>
        <img
          src={pizza.image}
          alt={pizza.name}
          className="pizza-img"
          loading="lazy"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400' }}
        />
        <div className="pizza-img-overlay" />
      </div>

      {/* Body */}
      <div className="pizza-body">
        <h3 className="pizza-name">{pizza.name}</h3>
        <p className="pizza-desc">{pizza.description}</p>
        <Stars rating={pizza.average_rating ?? 4.5} />
        {pizza.review_count > 0 && (
          <span className="pizza-review-count">({pizza.review_count} reviews)</span>
        )}

        {/* Size selector */}
        <div className="pizza-sizes" role="radiogroup" aria-label="Select size">
          {SIZES.map(s => (
            <button
              key={s.key}
              role="radio"
              aria-checked={selectedSize === s.key}
              className={`size-btn ${selectedSize === s.key ? 'size-active' : ''}`}
              onClick={() => setSelectedSize(s.key)}
            >
              <span className="size-letter">{s.label}</span>
              <span className="size-name">{s.key}</span>
            </button>
          ))}
        </div>

        {/* Price + CTA */}
        <div className="pizza-footer">
          <div className="pizza-price-wrap">
            <span className="pizza-price">₹{finalPrice}</span>
            {selectedSize !== 'Small' && (
              <span className="pizza-base-price">₹{pizza.price}</span>
            )}
          </div>
          <button
            className={`add-btn ${adding ? 'add-btn-loading' : ''} ${added ? 'add-btn-done' : ''}`}
            onClick={handleAdd}
            disabled={adding}
            aria-label={`Add ${pizza.name} ${selectedSize} to cart`}
          >
            {adding ? (
              <span className="add-spinner" />
            ) : added ? (
              <><span>✓</span> Added!</>
            ) : (
              <><span className="add-icon">+</span> Add to Cart</>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

/* ── Skeleton ────────────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="pizza-card pizza-skeleton">
      <div className="skel-img" />
      <div className="pizza-body">
        <div className="skel-line skel-title" />
        <div className="skel-line skel-desc" />
        <div className="skel-line skel-desc skel-short" />
        <div className="skel-line skel-price" />
      </div>
    </div>
  )
}

/* ── Main Component ──────────────────────────────────────────────────────── */
export default function Menu({ cartCount = 0, addToCart, cart = [] }) {
  const [pizzas,   setPizzas]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [search,   setSearch]   = useState('')
  const [category, setCategory] = useState('All')
  const [sort,     setSort]     = useState('')
  const [heroVisible, setHeroVisible] = useState(false)

  const debouncedSearch = useDebounce(search, 300)
  const { toasts, addToast } = useToast()

  // Hero entrance
  useEffect(() => { const t = setTimeout(() => setHeroVisible(true), 80); return () => clearTimeout(t) }, [])

  // Fetch all pizzas once (api.js handles filtering client-side)
  useEffect(() => {
    setLoading(true)
    api.getPizzas()
      .then(data => { setPizzas(data.results ?? data) })
      .catch(err  => setError(err.message || 'Could not load the menu. Please refresh the page.'))
      .finally(() => setLoading(false))
  }, [])

  // Filter & sort client-side for instant results
  const filtered = useMemo(() => {
    let list = [...pizzas]
    if (category !== 'All') list = list.filter(p => p.category === category)
    if (debouncedSearch)     list = list.filter(p =>
      p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(debouncedSearch.toLowerCase())
    )
    if (sort === 'price')    list.sort((a, b) => a.price - b.price)
    if (sort === '-price')   list.sort((a, b) => b.price - a.price)
    if (sort === 'name')     list.sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [pizzas, category, debouncedSearch, sort])

  useScrollReveal(filtered.length)

  const handleAddToCart = useCallback((pizza) => {
    addToCart(pizza)
    addToast(`${pizza.name} (${pizza.size}) added to cart!`)
  }, [addToCart, addToast])

  const resetFilters = () => { setSearch(''); setCategory('All'); setSort('') }

  const cartItemCount = cart.reduce((s, i) => s + i.quantity, 0)

  return (
    <div className="menu-root">
      <Nav1 cartCount={cartCount} />
      <Toast toasts={toasts} />

      {/* ── Hero ── */}
      <section className="menu-hero">
        <div className="menu-hero-bg" aria-hidden="true" />
        <div className="menu-hero-overlay" aria-hidden="true" />
        <div className={`menu-hero-content ${heroVisible ? 'hero-in' : ''}`}>
          <span className="menu-hero-badge">🍕 Our Menu</span>
          <h1 className="menu-hero-title">
            Pick Your <em>Favourite</em>
          </h1>
          <p className="menu-hero-sub">
            {pizzas.length} handcrafted pizzas made fresh daily
          </p>
        </div>
      </section>

      {/* ── Filters ── */}
      <section className="menu-filter-bar" role="search" aria-label="Filter and search pizzas">
        <div className="menu-filter-inner">
          {/* Search */}
          <div className="mf-search-wrap">
            <span className="mf-search-icon" aria-hidden="true">🔍</span>
            <input
              type="search"
              className="mf-search"
              placeholder="Search pizzas…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search pizzas"
            />
            {search && (
              <button className="mf-search-clear" onClick={() => setSearch('')} aria-label="Clear search">✕</button>
            )}
          </div>

          {/* Category pills */}
          <div className="mf-cats" role="group" aria-label="Category filter">
            {['All', 'Veg', 'Non-Veg'].map(cat => (
              <button
                key={cat}
                className={`mf-cat-btn ${category === cat ? 'mf-cat-active' : ''}`}
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
              >
                {cat === 'All' ? '🍕' : cat === 'Veg' ? '🥦' : '🍗'} {cat}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="mf-sort-wrap">
            <select
              className="mf-sort"
              value={sort}
              onChange={e => setSort(e.target.value)}
              aria-label="Sort pizzas"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <span className="mf-sort-arrow" aria-hidden="true">▾</span>
          </div>
        </div>

        {/* Active filter summary */}
        {!loading && (
          <p className="mf-count" aria-live="polite">
            {filtered.length === 0
              ? 'No pizzas found'
              : `${filtered.length} pizza${filtered.length !== 1 ? 's' : ''} found`
            }
            {(search || category !== 'All') && (
              <button className="mf-reset" onClick={resetFilters}>Reset filters</button>
            )}
          </p>
        )}
      </section>

      {/* ── Grid ── */}
      <section className="menu-grid-section">
        <div className="menu-grid">
          {loading && Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}

          {!loading && error && (
            <div className="menu-error">
              <span>⚠️</span>
              <h3>Oops! Something went wrong</h3>
              <p>{error}</p>
              <button className="menu-retry-btn" onClick={() => window.location.reload()}>Try Again</button>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="menu-empty">
              <span className="menu-empty-icon">🍕</span>
              <h3>No pizzas found</h3>
              <p>Try a different search or filter.</p>
              <button className="menu-reset-btn" onClick={resetFilters}>Reset filters</button>
            </div>
          )}

          {!loading && !error && filtered.map((pizza, i) => (
            <PizzaCard
              key={pizza.id}
              pizza={pizza}
              onAddToCart={handleAddToCart}
              delay={i * 60}
            />
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
