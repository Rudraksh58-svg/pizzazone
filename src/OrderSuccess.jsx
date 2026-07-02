import React, { useState, useEffect, useRef, useCallback } from 'react'
import './OrderSuccess.css'
import { Link } from 'react-router-dom'

/* ══════════════════════════════════════════
   CUSTOM HOOKS
══════════════════════════════════════════ */

/**
 * useStaggeredEntrance
 * Reveals a list of elements one by one.
 * Returns a Set of entered indices driven by useState + useEffect timeouts.
 */
function useStaggeredEntrance(count, baseDelay = 600, stagger = 100) {
  const [entered, setEntered] = useState(new Set())
  useEffect(() => {
    const timers = Array.from({ length: count }, (_, i) =>
      setTimeout(
        () => setEntered((prev) => new Set([...prev, i])),
        baseDelay + i * stagger
      )
    )
    return () => timers.forEach(clearTimeout)
  }, [count, baseDelay, stagger])
  return entered
}

/**
 * useCardVisible
 * Fires useState(true) after a short mount delay to trigger the card entrance.
 */
function useCardVisible(delay = 80) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return visible
}

/**
 * useCountDown
 * Counts down from `seconds` to 0, updating every 1s via useState + useEffect.
 * Returns { minutes, seconds, total } where total is remaining seconds.
 */
function useCountDown(initialSeconds = 30 * 60) {
  const [remaining, setRemaining] = useState(initialSeconds)
  useEffect(() => {
    if (remaining <= 0) return
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000)
    return () => clearInterval(id)
  }, [remaining])
  const mins = String(Math.floor(remaining / 60)).padStart(2, '0')
  const secs = String(remaining % 60).padStart(2, '0')
  return { mins, secs, total: remaining }
}

/**
 * useDeliveryProgress
 * Tracks 0–1 delivery progress via useState + useEffect interval.
 * Drives the animated progress bar and moped position.
 */
function useDeliveryProgress(duration = 2600) {
  const [progress, setProgress] = useState(0)
  const [started, setStarted] = useState(false)

  // Start after card is visible
  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 900)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!started) return
    const start = performance.now()
    const tick  = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setProgress(eased)
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [started, duration])

  return progress
}

/**
 * useConfetti
 * Manages a confetti burst via useState array.
 * Spawns particles on demand; each auto-removes after animation.
 */
function useConfetti() {
  const [pieces, setPieces] = useState([])
  const idRef = useRef(0)

  const burst = useCallback((count = 24) => {
    const newPieces = Array.from({ length: count }, () => ({
      id:     ++idRef.current,
      x:      10 + Math.random() * 80,
      delay:  Math.random() * 0.5,
      rotate: Math.random() * 720 - 360,
      color:  ['#d62828','#ff6b6b','#fff','#ffb3b3','#a31515','#ffd700'][
                Math.floor(Math.random() * 6)
              ],
      size:   5 + Math.random() * 8,
      shape:  Math.random() > 0.5 ? 'circle' : 'rect',
    }))
    setPieces(newPieces)
    setTimeout(() => setPieces([]), 3200)
  }, [])

  return { pieces, burst }
}

/**
 * useOrderId
 * Generates a stable order ID on mount via useState (no regeneration on re-render).
 */
function useOrderId() {
  const [orderId] = useState(
    () => Math.random().toString(36).substring(2, 8).toUpperCase()
  )
  return orderId
}

/**
 * useTypewriter
 * Types out a string character-by-character via useState + useEffect.
 */
function useTypewriter(text, speed = 40, startDelay = 800) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    setDisplayed('')
    let i = 0
    const startTimer = setTimeout(() => {
      const id = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) clearInterval(id)
      }, speed)
      return () => clearInterval(id)
    }, startDelay)
    return () => clearTimeout(startTimer)
  }, [text, speed, startDelay])
  return displayed
}

/* ══════════════════════════════════════════
   SUB-COMPONENTS
══════════════════════════════════════════ */

/** Animated SVG checkmark */
function CheckMark({ visible }) {
  return (
    <div className={`check-circle ${visible ? 'check-pop' : ''}`}>
      <svg viewBox="0 0 52 52" className="check-svg" aria-hidden="true">
        <circle
          className="check-ring"
          cx="26" cy="26" r="25"
          fill="none"
          strokeDasharray="166"
          strokeDashoffset={visible ? '0' : '166'}
        />
        <path
          className="check-tick"
          fill="none"
          d="M14 27 l8 8 l16-16"
          strokeDasharray="48"
          strokeDashoffset={visible ? '0' : '48'}
        />
      </svg>
    </div>
  )
}

/** Animated delivery progress bar */
function DeliveryTracker({ progress }) {
  const stages = [
    { label: 'Confirmed',  icon: '✅' },
    { label: 'Preparing',  icon: '👨‍🍳' },
    { label: 'On the Way', icon: '🛵' },
    { label: 'Delivered!', icon: '🎉' },
  ]

  // Determine active stage from progress
  const stageIdx = progress < 0.33 ? 0 : progress < 0.66 ? 1 : progress < 0.99 ? 2 : 3

  return (
    <div className="delivery-tracker">
      {/* Progress bar */}
      <div className="dt-bar-wrap">
        <div className="dt-bar-bg" />
        <div className="dt-bar-fill" style={{ width: `${progress * 100}%` }} />
        {/* Moped moves along the bar */}
        <span
          className="dt-moped"
          style={{ left: `calc(${progress * 100}% - ${progress > 0.05 ? 16 : 0}px)` }}
        >
          🛵
        </span>
      </div>

      {/* Stage labels */}
      <div className="dt-stages">
        {stages.map((s, i) => (
          <div
            key={s.label}
            className={`dt-stage ${i <= stageIdx ? 'stage-active' : ''} ${i < stageIdx ? 'stage-done' : ''}`}
          >
            <span className="dt-stage-icon">{s.icon}</span>
            <span className="dt-stage-label">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Delivery info row */
function InfoRow({ icon, label, value, entered, delay }) {
  return (
    <div
      className={`dinfo-row ${entered ? 'row-entered' : ''}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      <span className="dinfo-key">{icon} {label}</span>
      <span className="dinfo-val">{value}</span>
    </div>
  )
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
function OrderSuccess({ lastOrder }) {
  const orderId      = useOrderId()
  const cardVisible  = useCardVisible(80)
  const deliveryProg = useDeliveryProgress(2800)
  const { mins, secs } = useCountDown(28 * 60)
  const confetti     = useConfetti()

  const customerName = lastOrder?.customer?.name || 'valued customer'
  const typewriterText = `Your order #${orderId} is confirmed and being freshly prepared.`
  const typedText    = useTypewriter(typewriterText, 28, 1100)

  // Items stagger
  const itemCount    = lastOrder?.items?.length ?? 0
  const enteredItems = useStaggeredEntrance(itemCount, 700, 80)

  // Info rows stagger
  const infoRows = [
    lastOrder?.customer?.address && {
      icon: '📍', label: 'Delivering to',
      value: `${lastOrder.customer.address}, ${lastOrder.customer.city}`,
    },
    lastOrder?.customer?.phone && {
      icon: '📞', label: 'Contact',
      value: lastOrder.customer.phone,
    },
    lastOrder?.customer?.note && {
      icon: '📝', label: 'Note',
      value: lastOrder.customer.note,
    },
  ].filter(Boolean)
  const enteredRows  = useStaggeredEntrance(infoRows.length, 800, 100)

  // Trigger confetti burst when card becomes visible
  useEffect(() => {
    if (cardVisible) {
      const t = setTimeout(() => confetti.burst(28), 700)
      return () => clearTimeout(t)
    }
  }, [cardVisible])

  // Copy order ID to clipboard
  const [copied, setCopied] = useState(false)
  const copyOrderId = useCallback(() => {
    navigator.clipboard?.writeText(`#${orderId}`).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [orderId])

  return (
    <div className="success-page">
      {/* Confetti layer */}
      <div className="confetti-layer" aria-hidden="true">
        {confetti.pieces.map((p) => (
          <span
            key={p.id}
            className={`confetti-piece cp-${p.shape}`}
            style={{
              left: `${p.x}%`,
              background: p.color,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
              '--rotate': `${p.rotate}deg`,
            }}
          />
        ))}
      </div>

      <div className={`success-card ${cardVisible ? 'card-show' : ''}`}>

        {/* ── Animated checkmark ── */}
        <CheckMark visible={cardVisible} />

        {/* ── Headline ── */}
        <div className={`success-headline ${cardVisible ? 'headline-in' : ''}`}>
          <h1>Order Placed! 🎉</h1>
          <p className="success-sub">
            Thank you, <strong>{customerName}</strong>!
          </p>
        </div>

        {/* ── Typewriter message ── */}
        <p className="success-msg">
          {typedText}
          <span className="typing-cursor">|</span>
        </p>

        {/* ── Order ID (copyable) ── */}
        <button
          className={`order-id-pill ${copied ? 'pill-copied' : ''}`}
          onClick={copyOrderId}
          title="Click to copy"
        >
          <span className="oip-label">Order ID</span>
          <span className="oip-id">#{orderId}</span>
          <span className="oip-copy">{copied ? '✓ Copied!' : '📋 Copy'}</span>
        </button>

        {/* ── Countdown timer ── */}
        <div className={`countdown-wrap ${cardVisible ? 'countdown-in' : ''}`}>
          <span className="cd-icon">⏱</span>
          <div>
            <span className="cd-time">{mins}:{secs}</span>
            <span className="cd-label">Estimated delivery time</span>
          </div>
        </div>

        {/* ── Delivery tracker ── */}
        <DeliveryTracker progress={deliveryProg} />

        {/* ── Delivery info ── */}
        {infoRows.length > 0 && (
          <div className="delivery-info-box">
            {infoRows.map((row, i) => (
              <InfoRow
                key={i}
                {...row}
                entered={enteredRows.has(i)}
                delay={0.1 + i * 0.08}
              />
            ))}
          </div>
        )}

        {/* ── Order items ── */}
        {lastOrder?.items?.length > 0 && (
          <div className="order-summary-box">
            <h3>🍕 Your Order</h3>
            <div className="order-items">
              {lastOrder.items.map((item, i) => (
                <div
                  className={`order-item-row ${enteredItems.has(i) ? 'item-entered' : ''}`}
                  key={i}
                  style={{ transitionDelay: `${i * 0.07}s` }}
                >
                  <span className="oi-name">
                    {item.name}
                    {item.size && <span className="oi-size"> ({item.size})</span>}
                    <span className="oi-qty"> × {item.quantity}</span>
                  </span>
                  <span className="oi-price">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="order-total-row">
              <span>Total Paid</span>
              <span className="ot-price">₹{lastOrder.total}</span>
            </div>
          </div>
        )}

        {/* ── Action buttons ── */}
        <div className={`success-actions ${cardVisible ? 'actions-in' : ''}`}>
          <Link to="/" className="success-btn btn-home">
            🏠 Back to Home
            <span className="btn-shine" />
          </Link>
          <Link to="/menu" className="success-btn btn-menu">
            🍕 Order More
          </Link>
        </div>

      </div>
    </div>
  )
}

export default OrderSuccess