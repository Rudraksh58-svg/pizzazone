import React, { useState, useEffect, useRef, useCallback } from 'react'
import './Footer.css'
import { Link } from 'react-router-dom'
import { CONTACT, BRAND } from './data/constants'

/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const navLinks = [
  { to: '/',        label: 'Home',       icon: '🏠' },
  { to: '/about',   label: 'About Us',   icon: '📖' },
  { to: '/menu',    label: 'Our Menu',   icon: '🍕' },
  { to: '/gallery', label: 'Gallery',    icon: '📸' },
  { to: '/contact', label: 'Contact',    icon: '✉️' },
  { to: '/cart',    label: 'Cart',       icon: '🛒' },
]

const socialLinks = [
  { href: '#', label: 'Instagram', icon: '📸', color: '#e1306c' },
  { href: '#', label: 'Facebook',  icon: '📘', color: '#1877f2' },
  { href: '#', label: 'Twitter',   icon: '🐦', color: '#1da1f2' },
  { href: '#', label: 'WhatsApp',  icon: '💬', color: '#25d366' },
]

const contactItems = [
  { icon: '📍', value: () => CONTACT.address, href: () => CONTACT.mapLink,          external: true  },
  { icon: '📞', value: () => CONTACT.phone,   href: () => `tel:${CONTACT.phone}`,    external: false },
  { icon: '📧', value: () => CONTACT.email,   href: () => `mailto:${CONTACT.email}`, external: false },
  { icon: '🕐', value: () => CONTACT.hours,   href: () => null,                       external: false },
]

/* ══════════════════════════════════════════
   CUSTOM HOOKS
══════════════════════════════════════════ */

/**
 * useInView — fires useState once when element enters viewport
 */
function useInView(threshold = 0.15) {
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); io.unobserve(el) } },
      { threshold }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])

  return { ref, visible }
}

/**
 * useScrollProgress — tracks 0–1 reading progress of the page
 * Drives the animated scroll-progress bar at the footer top
 */
function useScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const update = () => {
      const scrolled  = window.scrollY
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      setProgress(maxScroll > 0 ? scrolled / maxScroll : 0)
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  return progress
}

/**
 * useNewsletterForm — handles email input, validation, submit state
 */
function useNewsletterForm() {
  const [email,     setEmail]     = useState('')
  const [status,    setStatus]    = useState('idle') // idle | sending | success | error
  const [error,     setError]     = useState('')

  const handleChange = useCallback((e) => {
    setEmail(e.target.value)
    if (error) setError('')
  }, [error])

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address')
      const input = document.getElementById('nl-email')
      if (input) { input.classList.add('nl-shake'); setTimeout(() => input.classList.remove('nl-shake'), 450) }
      return
    }
    setStatus('sending')
    setTimeout(() => {
      setStatus('success')
      setEmail('')
      setTimeout(() => setStatus('idle'), 4000)
    }, 1200)
  }, [email])

  return { email, status, error, handleChange, handleSubmit }
}

/**
 * usePizzaSpinner — slowly spins the pizza emoji in the brand section
 * Returns current rotation angle via useState + useEffect interval
 */
function usePizzaSpinner(speed = 0.3) {
  const [angle, setAngle] = useState(0)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (hovered) return // pause on hover
    const id = setInterval(() => {
      setAngle((a) => (a + speed) % 360)
    }, 16)
    return () => clearInterval(id)
  }, [hovered, speed])

  return { angle, setHovered }
}

/* ══════════════════════════════════════════
   SUB-COMPONENTS
══════════════════════════════════════════ */

/**
 * SocialIcon — tracks its own hover state via useState
 * to drive the tooltip and scale animation
 */
function SocialIcon({ link, index }) {
  const [hovered, setHovered] = useState(false)

  return (
    <a
      href={link.href}
      aria-label={link.label}
      className={`social-icon ${hovered ? 'si-hovered' : ''}`}
      style={{
        '--si-color': link.color,
        transitionDelay: `${index * 0.05}s`,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span className="si-emoji">{link.icon}</span>
      {hovered && <span className="si-tooltip">{link.label}</span>}
    </a>
  )
}

/**
 * NavLinkItem — tracks hover for the arrow slide animation
 */
function NavLinkItem({ link, index, visible }) {
  const [hovered, setHovered] = useState(false)

  return (
    <li
      className={`fl-item ${visible ? 'fl-entered' : ''}`}
      style={{ transitionDelay: `${0.08 + index * 0.06}s` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Link to={link.to} className="fl-link">
        <span className={`fl-arrow ${hovered ? 'arrow-slide' : ''}`}>›</span>
        <span className="fl-icon">{link.icon}</span>
        {link.label}
      </Link>
    </li>
  )
}

/**
 * NewsletterSection — animated subscribe strip
 */
function NewsletterSection({ visible }) {
  const { email, status, error, handleChange, handleSubmit } = useNewsletterForm()

  return (
    <div className={`footer-newsletter ${visible ? 'nl-visible' : ''}`}>
      <div className="nl-text">
        <span className="nl-label">Stay Updated</span>
        <p>Get exclusive deals &amp; new menu alerts straight to your inbox.</p>
      </div>
      <form className="nl-form" onSubmit={handleSubmit} noValidate>
        {status === 'success' ? (
          <div className="nl-success">
            <span>🎉</span>
            <span>You're subscribed!</span>
          </div>
        ) : (
          <>
            <div className="nl-input-wrap">
              <input
                id="nl-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={handleChange}
                className={error ? 'nl-input-error' : ''}
                disabled={status === 'sending'}
              />
              {error && <span className="nl-error">{error}</span>}
            </div>
            <button
              type="submit"
              className={`nl-btn ${status === 'sending' ? 'nl-sending' : ''}`}
              disabled={status === 'sending'}
            >
              {status === 'sending' ? <span className="nl-spinner" /> : 'Subscribe →'}
            </button>
          </>
        )}
      </form>
    </div>
  )
}

/* ══════════════════════════════════════════
   MAIN FOOTER
══════════════════════════════════════════ */
function Footer() {
  const { ref: footerRef, visible } = useInView(0.08)
  const scrollProgress = useScrollProgress()
  const pizza          = usePizzaSpinner(0.25)

  // Track which column has been hovered for a glow effect
  const [activeCol, setActiveCol] = useState(null)

  return (
    <footer className="footer" ref={footerRef}>

      {/* ── Scroll progress bar at top of footer ── */}
      <div className="footer-progress-bar">
        <div
          className="footer-progress-fill"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      {/* ── Newsletter strip ── */}
      <NewsletterSection visible={visible} />

      {/* ── Main grid ── */}
      <div className="footer-container">

        {/* Brand Column */}
        <div
          className={`footer-box footer-brand-box ${visible ? 'col-visible' : ''}`}
          style={{ transitionDelay: '0.05s' }}
          onMouseEnter={() => setActiveCol('brand')}
          onMouseLeave={() => setActiveCol(null)}
        >
          {/* Spinning pizza logo */}
          <div
            className="footer-logo"
            onMouseEnter={() => pizza.setHovered(true)}
            onMouseLeave={() => pizza.setHovered(false)}
          >
            <span
              className="footer-pizza-spin"
              style={{ transform: `rotate(${pizza.angle}deg)` }}
              aria-hidden="true"
            >
              🍕
            </span>
            <h2 className="footer-brand-name">{BRAND.name}</h2>
          </div>

          <p className="footer-tagline">{BRAND.tagline}</p>
          <p className="footer-founded">Est. {BRAND.founded} · {BRAND.city}</p>

          <div className="footer-socials">
            {socialLinks.map((link, i) => (
              <SocialIcon key={link.label} link={link} index={i} />
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div
          className={`footer-box ${visible ? 'col-visible' : ''}`}
          style={{ transitionDelay: '0.14s' }}
          onMouseEnter={() => setActiveCol('links')}
          onMouseLeave={() => setActiveCol(null)}
        >
          <h3 className="footer-col-title">Quick Links</h3>
          <ul className="footer-links-list">
            {navLinks.map((link, i) => (
              <NavLinkItem key={link.to} link={link} index={i} visible={visible} />
            ))}
          </ul>
        </div>

        {/* Contact Info */}
        <div
          className={`footer-box ${visible ? 'col-visible' : ''}`}
          style={{ transitionDelay: '0.22s' }}
          onMouseEnter={() => setActiveCol('contact')}
          onMouseLeave={() => setActiveCol(null)}
        >
          <h3 className="footer-col-title">Contact Info</h3>
          <div className="footer-contact-list">
            {contactItems.map((item, i) => {
              const href = item.href()
              const Tag  = href ? 'a' : 'div'
              return (
                <Tag
                  key={i}
                  href={href || undefined}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noreferrer' : undefined}
                  className={`footer-contact-item ${visible ? 'fci-visible' : ''}`}
                  style={{ transitionDelay: `${0.28 + i * 0.07}s` }}
                >
                  <span className="fci-icon">{item.icon}</span>
                  <span>{item.value()}</span>
                </Tag>
              )
            })}
          </div>

          {/* Opening hours badge */}
          <div className={`hours-badge ${visible ? 'badge-pop' : ''}`}>
            <span className="hours-dot" />
            <span>Open Today · {CONTACT.hours}</span>
          </div>
        </div>

      </div>

      {/* ── Bottom bar ── */}
      <div className={`footer-bottom ${visible ? 'bottom-visible' : ''}`}>
        <p>
          © {new Date().getFullYear()} {BRAND.name}. All Rights Reserved.
          Made with <span className="heart-beat">❤️</span> in {BRAND.city}.
        </p>
        <p className="footer-tagline-small">Freshly made · Never frozen · Always delicious</p>
      </div>

    </footer>
  )
}

export default Footer