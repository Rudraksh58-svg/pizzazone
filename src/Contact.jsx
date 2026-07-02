import React, { useState, useEffect, useRef, useCallback } from 'react'
import api from './api'
import './Contact.css'
import Nav1 from './Nav1'
import Footer from './Footer'
import { CONTACT } from './data/constants'

/* ══════════════════════════════════════════
   DATA
══════════════════════════════════════════ */
const infoCards = [
  {
    icon: '📍',
    title: 'Our Location',
    color: '#d62828',
    getValue: () => CONTACT.address,
    linkText: 'View on Map →',
    getHref: () => CONTACT.mapLink,
    isExternal: true,
  },
  {
    icon: '📞',
    title: 'Call Us',
    color: '#c41b1b',
    getValue: () => CONTACT.phone,
    linkText: 'Tap to Call →',
    getHref: () => `tel:${CONTACT.phone}`,
    isExternal: false,
  },
  {
    icon: '📧',
    title: 'Email Us',
    color: '#a31515',
    getValue: () => CONTACT.email,
    linkText: 'Send Email →',
    getHref: () => `mailto:${CONTACT.email}`,
    isExternal: false,
  },
  {
    icon: '🕐',
    title: 'Opening Hours',
    color: '#b71c1c',
    getValue: () => CONTACT.hours,
    linkText: "We're Open!",
    getHref: () => null,
    isExternal: false,
  },
]

const SUBJECTS = [
  'General Enquiry',
  'Bulk Order Request',
  'Feedback',
  'Complaint',
  'Catering / Events',
  'Other',
]

/* ══════════════════════════════════════════
   CUSTOM HOOKS
══════════════════════════════════════════ */

/** Scroll reveal via IntersectionObserver */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) }
      }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** Parallax hero bg on scroll */
function useParallax(factor = 0.22) {
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    const fn = () => setOffset(window.scrollY * factor)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [factor])
  return offset
}

/** Typed placeholder animation */
function useTypingPlaceholder(phrases, speed = 60, pause = 2000) {
  const [placeholder, setPlaceholder] = useState('')
  const [phraseIdx, setPhraseIdx] = useState(0)
  const [charIdx, setCharIdx]     = useState(0)
  const [deleting, setDeleting]   = useState(false)

  useEffect(() => {
    const current = phrases[phraseIdx]
    let timer

    if (!deleting && charIdx <= current.length) {
      timer = setTimeout(() => setCharIdx((c) => c + 1), speed)
    } else if (!deleting && charIdx > current.length) {
      timer = setTimeout(() => setDeleting(true), pause)
    } else if (deleting && charIdx > 0) {
      timer = setTimeout(() => setCharIdx((c) => c - 1), speed / 2)
    } else if (deleting && charIdx === 0) {
      setDeleting(false)
      setPhraseIdx((i) => (i + 1) % phrases.length)
    }

    setPlaceholder(current.slice(0, charIdx))
    return () => clearTimeout(timer)
  }, [charIdx, deleting, phraseIdx, phrases, speed, pause])

  return placeholder
}

/** Character count tracker */
function useCharCount(value, max) {
  const [count, setCount] = useState(0)
  useEffect(() => setCount(value.length), [value])
  const pct     = max ? (count / max) * 100 : 0
  const warning = pct > 80
  const over    = count > max
  return { count, pct, warning, over }
}

/** Tilt effect for info cards */
function useTilt(strength = 8) {
  const ref = useRef(null)
  const [style, setStyle] = useState({})
  const onMove = useCallback((e) => {
    const el = ref.current; if (!el) return
    const { left, top, width, height } = el.getBoundingClientRect()
    const x = (e.clientX - left) / width  - 0.5
    const y = (e.clientY - top)  / height - 0.5
    setStyle({ transform: `perspective(700px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) scale(1.04)` })
  }, [strength])
  const onLeave = useCallback(() => setStyle({}), [])
  return { ref, style, onMove, onLeave }
}

/* ══════════════════════════════════════════
   INFO CARD
══════════════════════════════════════════ */
function InfoCard({ card, index }) {
  const tilt = useTilt(8)
  const href = card.getHref()

  const inner = (
    <div
      className={`info-card reveal delay-${index + 1}`}
      style={{ '--card-color': card.color, ...tilt.style }}
      ref={tilt.ref}
      onMouseMove={tilt.onMove}
      onMouseLeave={tilt.onLeave}
    >
      <div className="ic-icon-wrap">
        <span className="ic-icon">{card.icon}</span>
      </div>
      <h3>{card.title}</h3>
      <p>{card.getValue()}</p>
      <span className="ic-link">{card.linkText}</span>
      <div className="ic-bottom-bar" />
    </div>
  )

  if (!href) return inner
  return (
    <a
      href={href}
      target={card.isExternal ? '_blank' : undefined}
      rel={card.isExternal ? 'noreferrer' : undefined}
      className="ic-anchor"
    >
      {inner}
    </a>
  )
}

/* ══════════════════════════════════════════
   FLOATING LABEL INPUT
══════════════════════════════════════════ */
function FloatField({ id, name, label, type = 'text', value, onChange, error, required, rows, hint }) {
  const [focused, setFocused] = useState(false)
  const filled = value.trim().length > 0
  const Tag    = rows ? 'textarea' : 'input'

  return (
    <div className={`ff-group ${focused ? 'ff-focused' : ''} ${filled ? 'ff-filled' : ''} ${error ? 'ff-error' : ''}`}>
      <Tag
        id={id}
        name={name}
        type={type}
        rows={rows}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete="off"
        required={required}
        placeholder=" "
      />
      <label htmlFor={id}>
        {label}{required && <span className="ff-req"> *</span>}
      </label>
      {hint && <span className="ff-hint">{hint}</span>}
      {error && <span className="ff-error-msg">{error}</span>}
    </div>
  )
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
function Contact({ cartCount }) {
  /* Form state */
  const [form, setForm] = useState({
    name: '', email: '', phone: '', subject: '', message: '',
  })
  const [errors,    setErrors]    = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [sending,   setSending]   = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  /* Hero animations */
  const [heroVisible, setHeroVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 80)
    return () => clearTimeout(t)
  }, [])

  const parallaxOffset = useParallax(0.22)

  /* Typing animation for message placeholder */

  /* Char counter for message */
  const msgCount = useCharCount(form.message, 500)

  /* Success confetti particles */
  const [confetti, setConfetti] = useState([])
  const confettiRef = useRef(0)

  useScrollReveal()

  /* ── Handlers ── */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }, [errors])

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Full name is required'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'A valid email is required'
    if (!form.message.trim()) e.message = 'Message cannot be empty'
    if (msgCount.over)        e.message = 'Message is too long (max 500 chars)'
    return e
  }

  /* Spawn confetti particles */
  const spawnConfetti = () => {
    const pieces = Array.from({ length: 18 }, () => ({
      id:    ++confettiRef.current,
      x:     Math.random() * 100,
      delay: Math.random() * 0.6,
      color: ['#d62828','#ff6b6b','#fff','#ffb3b3','#a31515'][Math.floor(Math.random() * 5)],
      size:  6 + Math.random() * 8,
    }))
    setConfetti(pieces)
    setTimeout(() => setConfetti([]), 2800)
  }

  const handleSubmit = useCallback((e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      // Shake the form
      const box = document.querySelector('.cfb-inner')
      if (box) { box.classList.add('form-shake'); setTimeout(() => box.classList.remove('form-shake'), 500) }
      return
    }
    setSending(true)
    api.sendContact(form)
      .then(() => {
        setSending(false)
        setSubmitted(true)
        spawnConfetti()
        setForm({ name: '', email: '', phone: '', subject: '', message: '' })
        setTimeout(() => setSubmitted(false), 6000)
      })
      .catch((err) => {
        setSending(false)
        console.error('Contact submit failed:', err)
        alert('Could not send your message. Please try again.')
      })
  }, [form, errors])

  return (
    <div className="contact-root">
      <Nav1 cartCount={cartCount} />

      {/* ══════════════════════
          HERO
      ══════════════════════ */}
      <section className="contact-hero">
        <div
          className="ch-bg"
          style={{ transform: `translateY(${parallaxOffset}px)` }}
          aria-hidden="true"
        />
        <div className="ch-gradient" aria-hidden="true" />

        <div className={`ch-content ${heroVisible ? 'hero-in' : ''}`}>
          <span className="ch-badge">
            <span className="ch-dot" />
            Get In Touch
          </span>
          <h1 className="ch-title">
            <span className="cht-1">Contact</span>
            <span className="cht-2">Us</span>
          </h1>
          <p className="ch-sub">We'd love to hear from you 🍕</p>
        </div>
      </section>

      {/* ══════════════════════
          INFO CARDS
      ══════════════════════ */}
      <section className="contact-info-section">
        <div className="section-header reveal">
          <span className="section-badge">✦ Find Us</span>
          <h2>Reach Us <em>Anytime</em></h2>
          <p className="section-sub">Multiple ways to get in touch with our team</p>
        </div>
        <div className="contact-info-cards">
          {infoCards.map((card, i) => (
            <InfoCard key={card.title} card={card} index={i} />
          ))}
        </div>
      </section>

      {/* ══════════════════════
          FORM
      ══════════════════════ */}
      <section className="contact-form-section">
        <div className="contact-form-box reveal">
          <div className="cfb-inner">

            {/* Confetti layer */}
            <div className="confetti-layer" aria-hidden="true">
              {confetti.map((p) => (
                <span
                  key={p.id}
                  className="confetti-piece"
                  style={{
                    left: `${p.x}%`,
                    background: p.color,
                    width: p.size,
                    height: p.size,
                    animationDelay: `${p.delay}s`,
                  }}
                />
              ))}
            </div>

            {/* Header */}
            <div className="cfb-header">
              <span className="section-badge" style={{ marginBottom: 12 }}>✦ Message Us</span>
              <h2>Send Us a <em>Message</em></h2>
              <p>Have a question, feedback, or a bulk order request? We'll get back to you within 24 hours.</p>
            </div>

            {/* Success banner */}
            {submitted && (
              <div className="success-banner">
                <span className="sb-icon">🎉</span>
                <div>
                  <strong>Message sent!</strong>
                  <p>We'll get back to you within 24 hours.</p>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate>
              <div className="cform-row">
                <FloatField
                  id="c-name" name="name" label="Full Name" required
                  value={form.name} onChange={handleChange} error={errors.name}
                />
                <FloatField
                  id="c-email" name="email" label="Email Address" type="email" required
                  value={form.email} onChange={handleChange} error={errors.email}
                />
              </div>

              <div className="cform-row">
                <FloatField
                  id="c-phone" name="phone" label="Phone Number" type="tel"
                  value={form.phone} onChange={handleChange}
                  hint="Optional — for faster response"
                />
                <div className="ff-group ff-select-wrap">
                  <select
                    id="c-subject" name="subject"
                    value={form.subject}
                    onChange={handleChange}
                  >
                    <option value="" disabled></option>
                    {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <label htmlFor="c-subject">Subject</label>
                  <span className="sel-arrow">▾</span>
                </div>
              </div>

              {/* Message with char counter */}
              <div className={`ff-group ff-msg ${msgCount.warning ? 'msg-warning' : ''} ${msgCount.over ? 'msg-over' : ''} ${errors.message ? 'ff-error' : ''}`}>
                <textarea
                  id="c-message" name="message" rows="5"
                  placeholder=""
                  value={form.message}
                  onChange={handleChange}
                />
                <label htmlFor="c-message">
                  Message<span className="ff-req"> *</span>
                </label>
                <div className="msg-counter">
                  <div
                    className="msg-counter-bar"
                    style={{ width: `${Math.min(msgCount.pct, 100)}%` }}
                  />
                  <span className={`msg-counter-num ${msgCount.over ? 'counter-over' : ''}`}>
                    {msgCount.count}/500
                  </span>
                </div>
                {errors.message && <span className="ff-error-msg">{errors.message}</span>}
              </div>

              {/* Submit */}
              <button
                type="submit"
                className={`submit-btn ${sending ? 'btn-sending' : ''}`}
                disabled={sending}
              >
                {sending ? (
                  <>
                    <span className="btn-spinner" />
                    Sending…
                  </>
                ) : (
                  <>Send Message <span className="btn-icon">📨</span></>
                )}
                <span className="btn-shimmer" />
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default Contact