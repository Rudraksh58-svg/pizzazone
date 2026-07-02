import React, { useEffect, useRef, useState, useCallback } from 'react'
import './Home.css'
import Footer from './Footer'
import Nav1 from './Nav1'
import { Link } from 'react-router-dom'
import { PIZZAS } from './data/pizzas'

/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const reviews = [
  { id: 1, name: 'Priya Sharma',  location: 'Ahmedabad', rating: 5, text: 'Absolutely the best pizza in Ahmedabad! The Cheese Burst is out of this world. Fresh, hot and delivered on time every single time.', avatar: 'PS', color: '#e63946' },
  { id: 2, name: 'Rahul Mehta',   location: 'Surat',     rating: 5, text: 'PizzaZone has ruined every other pizza place for me. The Paneer Tikka pizza is a masterpiece. My family orders every weekend!',           avatar: 'RM', color: '#d62828' },
  { id: 3, name: 'Ananya Patel',  location: 'Vadodara',  rating: 5, text: 'Crispy crust, generous toppings, and the service is fantastic. The BBQ Chicken pizza is my personal favourite — highly recommend!',          avatar: 'AP', color: '#c1121f' },
]

const whyCards = [
  { icon: '🧑‍🍳', title: 'Expert Chefs',      text: 'Our pizzas are crafted by experienced chefs who bring years of culinary passion to every stretch of dough.',      num: '01' },
  { icon: '🌿', title: 'Fresh Ingredients', text: 'We source only the freshest local produce, premium cheese, and hand-picked herbs — delivered to our kitchen daily.', num: '02' },
  { icon: '🚀', title: 'Fast Delivery',     text: 'Hot pizza at your door in 30 minutes or less. We never compromise on speed or temperature.',                          num: '03' },
  { icon: '❤️', title: 'Made with Love',    text: 'Every pizza is hand-stretched, topped generously, and baked with genuine care — you taste the difference.',           num: '04' },
]

const marqueeItems = [
  '🍕 Handcrafted Daily', '🧀 Premium Cheese', '🚀 30-Min Delivery',
  '⭐ 4.9 Rated', '🌿 Fresh Ingredients', '🔥 Wood-Fired Crust',
  '❤️ Made with Love', '🛵 Free Delivery ₹499+',
]

const features = [
  { icon: '🍕', label: 'Stone-baked crust',    desc: 'Authentic 450°C stone oven' },
  { icon: '🌿', label: 'Farm-fresh produce',   desc: 'Sourced locally every morning' },
  { icon: '🧀', label: 'Imported cheese',      desc: 'DOP mozzarella di bufala' },
  { icon: '🔥', label: 'Secret sauce blend',   desc: 'Three tomato varieties, slow-cooked' },
  { icon: '🛵', label: 'Live order tracking',  desc: 'GPS track from oven to door' },
  { icon: '♻️', label: 'Eco packaging',        desc: '100% compostable boxes' },
]

/* ══════════════════════════════════════════
   HOOKS
══════════════════════════════════════════ */

/** Scroll reveal via IntersectionObserver */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal,.reveal-left,.reveal-right,.reveal-scale,.reveal-blur')
    const io = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) } }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** Count-up number animation */
function useCountUp(target, duration = 1800) {
  const [val, setVal] = useState(0)
  const ref = useRef(null)
  const fired = useRef(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !fired.current) {
        fired.current = true
        const t0 = performance.now()
        const tick = now => {
          const p = Math.min((now - t0) / duration, 1)
          setVal(Math.floor((1 - Math.pow(1 - p, 4)) * target))
          if (p < 1) requestAnimationFrame(tick)
          else setVal(target)
        }
        requestAnimationFrame(tick)
      }
    }, { threshold: 0.6 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [target, duration])
  return { ref, val }
}

/** Mouse-tilt on 3-D card */
function useTilt(strength = 15) {
  const ref = useRef(null)
  const onMove = useCallback(e => {
    const el = ref.current
    if (!el) return
    const { left, top, width, height } = el.getBoundingClientRect()
    const x = (e.clientX - left) / width  - 0.5
    const y = (e.clientY - top)  / height - 0.5
    el.style.transform = `perspective(900px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) scale(1.03)`
  }, [strength])
  const onLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = ''
  }, [])
  return { ref, onMouseMove: onMove, onMouseLeave: onLeave }
}

/** Parallax scroll offset */
function useParallax(factor = 0.3) {
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    const onScroll = () => setOffset(window.scrollY * factor)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [factor])
  return offset
}

/* ══════════════════════════════════════════
   SUB-COMPONENTS
══════════════════════════════════════════ */

function StatItem({ target, suffix, label }) {
  const { ref, val } = useCountUp(target)
  return (
    <div className="stat-item" ref={ref}>
      <span className="stat-number">{val}{suffix}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

function PizzaCard({ pizza, index }) {
  const tilt = useTilt(10)
  const [added, setAdded] = useState(false)

  const handleAdd = (e) => {
    e.preventDefault()
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div
      className={`card-box reveal delay-${index + 1}`}
      {...tilt}
      style={{ '--card-index': index }}
    >
      <div className="card-img-wrap">
        <img src={`${pizza.image}?w=700&q=85`} alt={pizza.name} loading="lazy" />
        <div className="card-img-overlay" />
        <span className={`card-badge-tag ${pizza.category === 'Veg' ? 'veg' : 'nonveg'}`}>
          {pizza.category === 'Veg' ? '🥦 Veg' : '🍗 Non-Veg'}
        </span>
        <div className="card-quick-view">
          <Link to="/menu" className="quick-view-btn">Quick View</Link>
        </div>
      </div>
      <div className="card-content">
        <div className="card-meta">
          <span className="card-spice">🌶 Medium</span>
          <span className="card-time">⏱ 20 min</span>
        </div>
        <h3>{pizza.name}</h3>
        <p>{pizza.description}</p>
        <div className="card-footer-row">
          <span className="card-price">
            <span className="price-from">from</span> ₹{pizza.price}
          </span>
          <button
            className={`card-btn ${added ? 'card-btn-added' : ''}`}
            onClick={handleAdd}
          >
            {added ? '✓ Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ReviewCard({ review, index }) {
  return (
    <div className={`review-card reveal delay-${index + 1}`}>
      <div className="review-rating-row">
        <div className="review-stars">
          {Array.from({ length: review.rating }).map((_, i) => (
            <span className="star" key={i} style={{ animationDelay: `${i * 0.06}s` }}>★</span>
          ))}
        </div>
        <span className="review-verified">✓ Verified</span>
      </div>
      <p className="review-text">"{review.text}"</p>
      <div className="review-author">
        <div className="review-avatar" style={{ background: `linear-gradient(135deg, ${review.color}, ${review.color}aa)` }}>
          {review.avatar}
        </div>
        <div>
          <div className="review-name">{review.name}</div>
          <div className="review-location">📍 {review.location}</div>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════
   MAIN
══════════════════════════════════════════ */
function Home({ cartCount }) {
  const specialPizzas = PIZZAS.filter(p => p.is_featured).slice(0, 3)
  const parallaxY = useParallax(0.25)
  const [toastVisible, setToastVisible] = useState(false)
  const [activeFeature, setActiveFeature] = useState(0)
  useScrollReveal()

  /* Auto-rotate feature pills */
  useEffect(() => {
    const id = setInterval(() => setActiveFeature(p => (p + 1) % features.length), 2800)
    return () => clearInterval(id)
  }, [])

  /* Show welcome toast once */
  useEffect(() => {
    const timer = setTimeout(() => {
      setToastVisible(true)
      setTimeout(() => setToastVisible(false), 4200)
    }, 2200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="home-root">
      <Nav1 cartCount={cartCount} />

      {/* ── TOAST ── */}
      <div className={`toast-notif ${toastVisible ? 'toast-show' : ''}`} aria-live="polite">
        <span className="toast-icon">🍕</span>
        <div>
          <strong>Fresh pizzas ready!</strong>
          <p>Order now &amp; get free delivery on ₹499+</p>
        </div>
        <button className="toast-close" onClick={() => setToastVisible(false)}>✕</button>
      </div>

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="hero-section">
        {/* Parallax background layer */}
        <div
          className="hero-bg"
          style={{ transform: `translateY(${parallaxY}px)` }}
          aria-hidden="true"
        />
        <div className="hero-overlay-gradient" aria-hidden="true" />

        {/* Floating emojis */}
        <div className="hero-floats" aria-hidden="true">
          {['🍕','🧀','🍅','🌿','🔥'].map((e, i) => (
            <span className="hero-float" key={i} style={{ '--fi': i }}>{e}</span>
          ))}
        </div>

        <div className="hero-overlay">
          {/* Live badge */}
          <span className="hero-badge">
            <span className="hero-badge-dot" />
            Freshly Made Every Day
          </span>

          {/* Headline — each word clips up */}
          <h1 className="hero-title">
            <span className="hero-title-line">Crafted with</span>
            <span className="hero-title-line accent">Passion &amp; Fire</span>
          </h1>

          <p className="hero-subtitle">
            Handcrafted pizzas with premium ingredients, rich cheese,
            and unforgettable flavour — delivered piping hot to your door.
          </p>

          {/* Feature pills */}
          <div className="hero-features" aria-hidden="true">
            {features.slice(0, 4).map((f, i) => (
              <span
                key={i}
                className={`hero-feature-pill ${activeFeature === i ? 'pill-active' : ''}`}
              >
                {f.icon} {f.label}
              </span>
            ))}
          </div>

          <div className="hero-buttons">
            <Link to="/menu"  className="hero-btn hero-btn-primary">Order Now 🛒</Link>
            <Link to="/about" className="hero-btn hero-btn-secondary">Our Story →</Link>
          </div>

          {/* Scroll mouse cue */}
          <div className="hero-scroll-cue" aria-hidden="true">
            <div className="scroll-mouse"><div className="scroll-wheel" /></div>
            <span>Scroll to explore</span>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          STATS
      ══════════════════════════════════════════ */}
      <section className="stats-bar">
        <div className="stats-inner">
          <StatItem target={9}    suffix="+"    label="Pizza Varieties" />
          <div className="stat-divider" />
          <StatItem target={5000} suffix="+"    label="Happy Customers" />
          <div className="stat-divider" />
          <StatItem target={49}   suffix=" ★"  label="Average Rating"  />
          <div className="stat-divider" />
          <StatItem target={30}   suffix=" min" label="Avg. Delivery"   />
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WELCOME — split layout
      ══════════════════════════════════════════ */}
      <section className="welcome-section">
        <div className="welcome-grid">
          <div className="welcome-text">
            <span className="section-badge reveal">✦ Who We Are</span>
            <h2 className="reveal delay-1">
              Delicious Pizza,<br /><em>Freshly Made</em>
            </h2>
            <div className="welcome-divider reveal delay-2" />
            <p className="reveal delay-2">
              At PizzaZone, we believe every pizza should be a perfect blend of
              fresh ingredients, authentic flavours, and passion for quality.
              Whether you love classic Margherita or cheesy indulgence, we serve
              happiness in every bite.
            </p>
            <p className="reveal delay-3" style={{ marginTop: '16px' }}>
              From our stone-fired ovens to your doorstep, every detail is
              obsessed over — so you get restaurant quality at home, every time.
            </p>
            <Link to="/about" className="welcome-cta reveal delay-4">
              Discover our story <span className="wcta-arrow">→</span>
            </Link>
          </div>

          <div className="welcome-visual reveal-right delay-1">
            <div className="welcome-img-stack">
              <img
                src="https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=600&q=85"
                alt="Chef making pizza"
                className="wimg-main"
                loading="lazy"
              />
              <img
                src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&q=80"
                alt="Pizza close-up"
                className="wimg-secondary"
                loading="lazy"
              />
              <div className="wimg-badge">
                <span className="wimg-badge-num">5+</span>
                <span className="wimg-badge-txt">Years of craft</span>
              </div>
            </div>
          </div>
        </div>
      </section>  

      {/* ══════════════════════════════════════════
          PIZZA CARDS
      ══════════════════════════════════════════ */}
      <section className="special-section">
        <div className="section-header reveal">
          <span className="section-badge">✦ Menu Highlights</span>
          <h2>Our <em>Special</em> Pizzas</h2>
          <p className="section-sub">Hand-picked favourites from our wood-fired kitchen</p>
        </div>
        <div className="special-cards">
          {specialPizzas.map((pizza, i) => (
            <PizzaCard key={pizza.id} pizza={pizza} index={i} />
          ))}
        </div>
        <Link to="/menu" className="view-all-btn reveal">
          View Full Menu <span className="vab-arrow">→</span>
        </Link>
      </section>

      {/* ══════════════════════════════════════════
          FEATURES STRIP (horizontal scroll)
      ══════════════════════════════════════════ */}
      <section className="features-section">
        <div className="features-header reveal">
          <span className="section-badge" style={{ color: 'white', background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.25)' }}>✦ Our Promise</span>
          <h2 style={{ color: 'white' }}>Why Every Bite <em>Matters</em></h2>
        </div>
        <div className="features-track">
          {features.map((f, i) => (
            <div
              className="feature-card reveal"
              key={i}
              style={{ transitionDelay: `${i * 0.07}s` }}
            >
              <div className="feature-icon">{f.icon}</div>
              <strong className="feature-label">{f.label}</strong>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHY US
      ══════════════════════════════════════════ */}
      <section className="why-section">
        <div className="section-header reveal">
          <span className="section-badge">✦ Why PizzaZone?</span>
          <h2>What Makes Us <em>Special</em></h2>
        </div>
        <div className="why-grid">
          {whyCards.map((card, i) => (
            <div className={`why-card reveal delay-${i + 1}`} key={card.title}>
              <span className="why-num">{card.num}</span>
              <div className="why-icon-wrap">
                <span className="why-icon">{card.icon}</span>
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <div className="why-card-line" />
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          REVIEWS
      ══════════════════════════════════════════ */}
      <section className="reviews-section">
        <div className="section-header reveal">
          <span className="section-badge">✦ Customer Love</span>
          <h2>What Our <em>Customers</em> Say</h2>
          <div className="review-overall">
            <span className="overall-score">4.9</span>
            <div>
              <div style={{ display: 'flex', gap: '3px', marginBottom: '4px' }}>
                {Array.from({ length: 5 }).map((_, i) => <span key={i} style={{ color: '#f59e0b', fontSize: '1rem' }}>★</span>)}
              </div>
              <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Based on 5,000+ reviews</span>
            </div>
          </div>
        </div>
        <div className="reviews-grid">
          {reviews.map((r, i) => <ReviewCard key={r.id} review={r} index={i} />)}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          CTA
      ══════════════════════════════════════════ */}
      <section className="cta-section">
        <div className="cta-orb cta-orb-1" aria-hidden="true" />
        <div className="cta-orb cta-orb-2" aria-hidden="true" />
        <div className="cta-orb cta-orb-3" aria-hidden="true" />
        <div className="cta-box">
          <div className="cta-pizza-wrap reveal">
            <span className="cta-pizza-spin">🍕</span>
          </div>
          <h2 className="reveal delay-1">
            Ready to Taste the<br /><em>Best Pizza</em> in Town?
          </h2>
          <p className="reveal delay-2">
            Order now and enjoy fresh, hot pizza made with love —
            delivered right to your door in under 30 minutes.
          </p>
          <div className="cta-trust reveal delay-3">
            <span>✓ Free delivery on ₹499+</span>
            <span>✓ No hidden charges</span>
            <span>✓ 30-min guarantee</span>
          </div>
          <div className="cta-buttons reveal delay-4">
            <Link to="/menu"    className="cta-btn cta-btn-primary">Order Now 🍕</Link>
            <Link to="/contact" className="cta-btn cta-btn-outline">Contact Us →</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Home