import React, { useState, useEffect, useRef, useCallback } from 'react'
import './About.css'
import Nav1 from './Nav1'
import Footer from './Footer'
import { Link } from 'react-router-dom'
import { BRAND } from './data/constants'

/* ══════════════════════════════════════════════
   DATA
══════════════════════════════════════════════ */
const team = [
  {
    name: 'Chef Arjun Patel',
    role: 'Head Chef & Co-Founder',
    emoji: '🧑‍🍳',
    accent: '#d62828',
    tags: ['Naples-trained', 'Dough Expert', 'Sauce Master'],
    desc: '15 years of Italian and fusion pizza mastery. Arjun trained in Naples and brought authentic flavours to Ahmedabad.',
  },
  {
    name: 'Sneha Mehta',
    role: 'Co-Founder & Operations',
    emoji: '👩‍💼',
    accent: '#a31515',
    tags: ['Operations', 'Strategy', 'Customer Care'],
    desc: "The brain behind PizzaZone's seamless operations. Sneha ensures every order is perfect from kitchen to doorstep.",
  },
  {
    name: 'Ravi Shah',
    role: 'Head of Delivery & Logistics',
    emoji: '🛵',
    accent: '#c41b1b',
    tags: ['30-Min Delivery', 'GPS Tracking', 'Fleet Manager'],
    desc: "Ravi's fleet keeps your pizza hot. He's obsessed with the 30-minute promise and hasn't broken it yet.",
  },
]

const milestones = [
  { year: '2019', icon: '🍕', event: 'PizzaZone founded in a small kitchen in Ahmedabad with just 4 pizza recipes.' },
  { year: '2020', icon: '🚀', event: 'Survived the pandemic by pivoting fully to delivery. Orders tripled overnight.' },
  { year: '2021', icon: '🎉', event: 'Expanded menu to 9 varieties. Crossed 1,000 happy customers.' },
  { year: '2023', icon: '⭐', event: 'Launched online ordering. Rated #1 pizza place in Ahmedabad on local food apps.' },
  { year: '2026', icon: '📍', event: 'Serving 5,000+ customers across Gujarat with plans to open our second location.' },
]

const values = [
  { icon: '🌿', title: 'Fresh Always',     text: 'No frozen dough, no shortcuts. Every pizza is made from scratch using ingredients sourced fresh each morning.' },
  { icon: '🤝', title: 'Community First',  text: 'We source locally, hire locally, and give back to the Ahmedabad community that gave us our start.' },
  { icon: '✨', title: 'Quality Obsessed', text: "We taste every batch of sauce, check every crust, and never let a pizza leave our kitchen that we wouldn't eat ourselves." },
]

const statsData = [
  { target: 9,    suffix: '+',    label: 'Pizza Varieties' },
  { target: 5000, suffix: '+',    label: 'Happy Customers' },
  { target: 49,   suffix: ' ★',  label: 'Avg. Rating' },
  { target: 7,    suffix: ' yrs', label: 'In Business' },
]

const FLOATS = ['🍕', '🧀', '🌿', '🔥', '⭐']

/* ══════════════════════════════════════════════
   CUSTOM HOOKS  (useState + useEffect only)
══════════════════════════════════════════════ */

/* ── 1. Parallax offset via scroll ── */
function useParallax(factor = 0.22) {
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    const handleScroll = () => setOffset(window.scrollY * factor)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [factor])
  return offset
}

/* ── 2. Scroll reveal (adds .visible class) ── */
function useScrollReveal() {
  useEffect(() => {
    const selector = '.reveal, .reveal-left, .reveal-right, .reveal-scale'
    const elements = document.querySelectorAll(selector)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

/* ── 3. Count-up number animation ── */
function useCountUp(target, duration = 1800) {
  const [value, setValue] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)
  const elementRef = useRef(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true)
        }
      },
      { threshold: 0.6 }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [hasStarted])

  useEffect(() => {
    if (!hasStarted) return

    const startTime = performance.now()

    const tick = (currentTime) => {
      const elapsed  = currentTime - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out quartic
      const eased = 1 - Math.pow(1 - progress, 4)
      setValue(Math.floor(eased * target))

      if (progress < 1) {
        requestAnimationFrame(tick)
      } else {
        setValue(target)
      }
    }

    requestAnimationFrame(tick)
  }, [hasStarted, target, duration])

  return { ref: elementRef, value }
}

/* ── 4. Mouse tilt (3-D card effect) ── */
function useTilt(strength = 12) {
  const cardRef  = useRef(null)
  const [tiltStyle, setTiltStyle] = useState({})

  const handleMouseMove = useCallback((e) => {
    const card = cardRef.current
    if (!card) return
    const { left, top, width, height } = card.getBoundingClientRect()
    const x = (e.clientX - left) / width  - 0.5
    const y = (e.clientY - top)  / height - 0.5
    setTiltStyle({
      transform: `perspective(800px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) scale(1.04)`,
    })
  }, [strength])

  const handleMouseLeave = useCallback(() => {
    setTiltStyle({ transform: 'perspective(800px) rotateY(0deg) rotateX(0deg) scale(1)' })
  }, [])

  return { cardRef, tiltStyle, handleMouseMove, handleMouseLeave }
}

/* ── 5. Single-element intersection (used by timeline) ── */
function useInView(threshold = 0.3) {
  const [isVisible, setIsVisible] = useState(false)
  const elementRef = useRef(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold])

  return { elementRef, isVisible }
}

/* ══════════════════════════════════════════════
   SUB-COMPONENTS
══════════════════════════════════════════════ */

/* Animated stat block */
function StatBlock({ target, suffix, label }) {
  const { ref, value } = useCountUp(target)
  return (
    <div className="about-stat" ref={ref}>
      <span className="astat-num">{value}{suffix}</span>
      <span className="astat-label">{label}</span>
    </div>
  )
}

/* Team card with 3-D tilt */
function TeamCard({ member, index }) {
  const { cardRef, tiltStyle, handleMouseMove, handleMouseLeave } = useTilt(10)

  return (
    <div
      className={`team-card reveal delay-${index + 1}`}
      ref={cardRef}
      style={{ ...tiltStyle, '--card-accent': member.accent }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Top accent bar — slides in on hover via CSS */}
      <div className="tc-accent-bar" />

      {/* Radial glow overlay */}
      <div className="tc-glow" />

      <div className="team-emoji-wrap">
        <span className="team-emoji">{member.emoji}</span>
      </div>

      <h3>{member.name}</h3>
      <span className="team-role">{member.role}</span>
      <p className="team-desc">{member.desc}</p>

      <div className="team-tags">
        {member.tags.map((tag) => (
          <span className="team-tag" key={tag}>{tag}</span>
        ))}
      </div>
    </div>
  )
}

/* Timeline item — animates in when it enters the viewport */
function TimelineItem({ item, index }) {
  const { elementRef, isVisible } = useInView(0.3)

  return (
    <div
      className={`timeline-item ${isVisible ? 'tl-visible' : ''}`}
      ref={elementRef}
      style={{ transitionDelay: `${index * 0.11}s` }}
    >
      {/* Year */}
      <div className="tl-year-col">
        <span className="tl-year">{item.year}</span>
      </div>

      {/* Centre: icon bubble + connector line */}
      <div className="tl-centre">
        <div className="tl-icon">{item.icon}</div>
        {index < milestones.length - 1 && (
          <div className="tl-connector">
            <div className={`tl-fill ${isVisible ? 'tl-fill-run' : ''}`} />
          </div>
        )}
      </div>

      {/* Event text */}
      <div className="tl-body">
        <p>{item.event}</p>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════ */
function About({ cartCount }) {
  const parallaxOffset = useParallax(0.22)

  // Hero elements — stagger animate on mount
  const [heroVisible, setHeroVisible] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setHeroVisible(true), 60)
    return () => clearTimeout(timer)
  }, [])

  // Active feature pill rotation
  const [activePill, setActivePill] = useState(0)
  const pillLabels = ['Naples-trained chefs', 'Stone-fired ovens', 'Daily fresh ingredients', '30-min delivery']
  useEffect(() => {
    const id = setInterval(() => setActivePill((p) => (p + 1) % pillLabels.length), 2800)
    return () => clearInterval(id)
  }, [])

  useScrollReveal()

  return (
    <div className="about-root">
      <Nav1 cartCount={cartCount} />

      {/* ══════════════════════
          HERO
      ══════════════════════ */}
      <section className="about-hero">
        {/* Parallax bg layer */}
        <div
          className="about-hero-bg"
          style={{ transform: `translateY(${parallaxOffset}px)` }}
          aria-hidden="true"
        />
        <div className="about-hero-gradient" aria-hidden="true" />

        {/* Floating emoji decorations */}
        <div className="hero-floats" aria-hidden="true">
          {FLOATS.map((emoji, i) => (
            <span className="hero-float" key={i} style={{ '--fi': i }}>{emoji}</span>
          ))}
        </div>

        <div className={`about-overlay ${heroVisible ? 'hero-in' : ''}`}>
          {/* Live badge */}
          <span className="about-badge">
            <span className="about-badge-dot" />
            Our Story
          </span>

          {/* Big staggered headline */}
          <h1 className="about-title">
            <span className="atl atl-1">Our</span>
            <span className="atl atl-2">Story</span>
          </h1>

          <p className="about-hero-sub">
            From a small apartment kitchen to Gujarat's most-loved pizza brand.
          </p>

          {/* Auto-rotating info pills */}
          <div className="hero-pills">
            {pillLabels.map((label, i) => (
              <span
                key={i}
                className={`hero-pill ${activePill === i ? 'pill-active' : ''}`}
              >
                {label}
              </span>
            ))}
          </div>

          {/* Scroll cue */}
          <div className="hero-scroll-cue" aria-hidden="true">
            <div className="scroll-mouse"><div className="scroll-wheel" /></div>
            <span>Scroll</span>
          </div>
        </div>
      </section>

      {/* ══════════════════════
          STORY
      ══════════════════════ */}
      <section className="about-story">
        <div className="story-grid">
          {/* Text */}
          <div className="story-text">
            <span className="section-badge reveal">✦ Our Story</span>
            <h2 className="reveal delay-1">
              From a Small Kitchen to<br /><em>Gujarat's Favourite Pizza</em>
            </h2>
            <div className="story-divider reveal delay-2" />
            <p className="reveal delay-2">
              PizzaZone was a simple belief — that great pizza
              doesn't require a fancy restaurant. Just great ingredients, passionate
              hands, and a burning oven.
            </p>
            <p className="reveal delay-3">
              Co-founders Arjun and Sneha started by making pizzas for friends and
              family in their Ahmedabad apartment. The response was overwhelming.
              Within months, they opened their first delivery-only kitchen.
            </p>
            <p className="reveal delay-4">
              Today, we serve thousands across Gujarat — but every pizza is still
              made fresh to order, never frozen, never rushed.
            </p>
            <Link to="/menu" className="story-cta reveal delay-4">
              Explore Our Menu
              <span className="story-cta-icon">🍕</span>
            </Link>
          </div>

          {/* Stacked images */}
          <div className="story-visual reveal-right delay-1">
            <div className="story-img-stack">
              <img
                src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&q=85"
                alt="PizzaZone kitchen"
                className="simg-main"
                loading="lazy"
              />
              <img
                src="https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=400&q=80"
                alt="Chef at work"
                className="simg-secondary"
                loading="lazy"
              />
              <div className="simg-badge">
                <span className="sib-num">2019</span>
                <span className="sib-txt">Where it began</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════
          STATS BAR
      ══════════════════════ */}
      <section className="about-stats-section">
        <div className="about-stats-inner">
          {statsData.map((s, i) => (
            <React.Fragment key={i}>
              <StatBlock target={s.target} suffix={s.suffix} label={s.label} />
              {i < statsData.length - 1 && <div className="stat-divider" />}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* ══════════════════════
          VALUES
      ══════════════════════ */}
      <section className="about-values">
        <div className="section-header reveal">
          <span className="section-badge">✦ What We Stand For</span>
          <h2>Our <em>Values</em></h2>
          <p className="section-sub">The principles that guide every pizza we make</p>
        </div>
        <div className="values-grid">
          {values.map((v, i) => (
            <div className={`value-card reveal delay-${i + 1}`} key={v.title}>
              <div className="value-icon-wrap">
                <span className="value-icon">{v.icon}</span>
              </div>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
              <div className="value-bottom-line" />
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════
          TEAM
      ══════════════════════ */}
      <section className="about-team">
        <div className="section-header reveal">
          <span className="section-badge">✦ The People</span>
          <h2>Meet the <em>Team</em></h2>
          <p className="section-sub">The passionate people behind every great slice</p>
        </div>
        <div className="team-grid">
          {team.map((member, i) => (
            <TeamCard key={i} member={member} index={i} />
          ))}
        </div>
      </section>

      {/* ══════════════════════
          CTA
      ══════════════════════ */}
      <section className="about-cta">
        <div className="cta-orb cta-orb-1" aria-hidden="true" />
        <div className="cta-orb cta-orb-2" aria-hidden="true" />

        <div className="cta-inner">
          <div className="cta-pizza-spin reveal">🍕</div>
          <h2 className="reveal delay-1">
            Taste the PizzaZone<br /><em>Difference</em>
          </h2>
          <p className="reveal delay-2">
            Join thousands of happy customers who made us their go-to pizza place.
          </p>
          <div className="cta-actions reveal delay-3">
            <Link to="/menu"    className="cta-btn cta-primary">Order Now 🍕</Link>
            <Link to="/contact" className="cta-btn cta-outline">Get in Touch →</Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default About