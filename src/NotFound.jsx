import React, { useState, useEffect, useRef, useCallback } from 'react'
import './NotFound.css'
import { Link } from 'react-router-dom'

/* ══════════════════════════════════════════
   CUSTOM HOOKS
══════════════════════════════════════════ */

/**
 * useCardVisible
 * Fires useState(true) after mount delay → card entrance animation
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
 * usePizzaFloat
 * Drives a continuous floating + wobble animation via useState angle + useEffect rAF loop.
 * Returns { y, rotation } for the pizza emoji inline style.
 */
function usePizzaFloat() {
  const [y,        setY]        = useState(0)
  const [rotation, setRotation] = useState(0)
  const startRef = useRef(null)

  useEffect(() => {
    const tick = (timestamp) => {
      if (!startRef.current) startRef.current = timestamp
      const elapsed = (timestamp - startRef.current) / 1000

      // Gentle figure-8 float
      const floatY    = Math.sin(elapsed * 1.2) * 14
      const wobble    = Math.sin(elapsed * 2.0) * 8

      setY(floatY)
      setRotation(wobble)
      requestAnimationFrame(tick)
    }
    const rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return { y, rotation }
}

/**
 * useCounterDigits
 * Animates each digit of "404" rolling in independently via useState + useEffect.
 * Returns array of [displayed0, displayed1, displayed2].
 */
function useCounterDigits(target = '404', triggerDelay = 400) {
  const [digits, setDigits] = useState(['0', '0', '0'])

  useEffect(() => {
    const targetDigits = target.split('')

    targetDigits.forEach((finalDigit, pos) => {
      const isFinalNumeric = !isNaN(parseInt(finalDigit))
      const total = isFinalNumeric ? 10 : 1
      const delay = triggerDelay + pos * 120

      let step = 0
      const interval = 60
      const steps = total + 2 // a few extra spins feel snappier

      const start = setTimeout(() => {
        const id = setInterval(() => {
          step++
          if (step >= steps) {
            clearInterval(id)
            setDigits((prev) => {
              const next = [...prev]
              next[pos] = finalDigit
              return next
            })
          } else {
            const spinning = String(step % 10)
            setDigits((prev) => {
              const next = [...prev]
              next[pos] = spinning
              return next
            })
          }
        }, interval)
        return () => clearInterval(id)
      }, delay)

      return () => clearTimeout(start)
    })
  }, [target, triggerDelay])

  return digits
}

/**
 * useFloatingParticles
 * Spawns floating pizza-themed particles via useState.
 * Each particle moves upward and fades, auto-removed after animation.
 */
function useFloatingParticles(active) {
  const [particles, setParticles] = useState([])
  const idRef = useRef(0)

  useEffect(() => {
    if (!active) return
    const emojis = ['🍕', '🧀', '🍅', '🌿', '🔥', '⭐']

    const spawn = () => {
      const id = ++idRef.current
      setParticles((prev) => [
        ...prev,
        {
          id,
          emoji: emojis[Math.floor(Math.random() * emojis.length)],
          x:     5 + Math.random() * 90,
          size:  1.2 + Math.random() * 1.8,
          dur:   3 + Math.random() * 2,
          delay: Math.random() * 0.5,
        },
      ])
      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id))
      }, 5500)
    }

    spawn() // first one immediately
    const intervalId = setInterval(spawn, 1800)
    return () => clearInterval(intervalId)
  }, [active])

  return particles
}

/**
 * useTypewriter
 * Types a string character by character via useState + useEffect interval.
 */
function useTypewriter(text, speed = 35, startDelay = 900) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    setDisplayed('')
    let i = 0
    const t = setTimeout(() => {
      const id = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) clearInterval(id)
      }, speed)
      return () => clearInterval(id)
    }, startDelay)
    return () => clearTimeout(t)
  }, [text, speed, startDelay])
  return displayed
}

/**
 * useButtonHover
 * Tracks hover state for a button via useState.
 * Returns props to spread onto the button.
 */
function useButtonHover() {
  const [hovered, setHovered] = useState(false)
  return {
    hovered,
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
  }
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
function NotFound() {
  const cardVisible = useCardVisible(80)
  const pizza       = usePizzaFloat()
  const digits      = useCounterDigits('404', 350)
  const particles   = useFloatingParticles(cardVisible)
  const typedText   = useTypewriter(
    "Looks like this page went missing — just like the last slice of pizza. Let's get you back to something delicious.",
    28,
    1000
  )

  const homeBtn = useButtonHover()
  const menuBtn = useButtonHover()

  // Pizza click — burst wobble via useState
  const [pizzaClicked, setPizzaClicked] = useState(false)
  const handlePizzaClick = useCallback(() => {
    setPizzaClicked(true)
    setTimeout(() => setPizzaClicked(false), 600)
  }, [])

  return (
    <div className="notfound-page">
      {/* Floating background particles */}
      <div className="nf-particles" aria-hidden="true">
        {particles.map((p) => (
          <span
            key={p.id}
            className="nf-particle"
            style={{
              left:              `${p.x}%`,
              fontSize:          `${p.size}rem`,
              animationDuration: `${p.dur}s`,
              animationDelay:    `${p.delay}s`,
            }}
          >
            {p.emoji}
          </span>
        ))}
      </div>

      {/* Animated background blobs */}
      <div className="nf-blob nf-blob-1" aria-hidden="true" />
      <div className="nf-blob nf-blob-2" aria-hidden="true" />

      <div className={`notfound-card ${cardVisible ? 'card-show' : ''}`}>

        {/* Pizza emoji — floating animation driven by usePizzaFloat (useState + rAF) */}
        <div
          className={`notfound-emoji-wrap ${pizzaClicked ? 'pizza-burst' : ''}`}
          onClick={handlePizzaClick}
          title="Click me!"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handlePizzaClick()}
          aria-label="Spinning pizza"
        >
          <span
            className="notfound-emoji"
            style={{
              transform: `translateY(${pizza.y}px) rotate(${pizza.rotation}deg)`,
            }}
          >
            🍕
          </span>
          {/* Orbit ring */}
          <div className="pizza-orbit" aria-hidden="true">
            <span className="orbit-dot" />
          </div>
        </div>

        {/* 404 — each digit animated by useCounterDigits (useState + setInterval) */}
        <div className={`nf-404 ${cardVisible ? 'digits-show' : ''}`}>
          {digits.map((d, i) => (
            <span key={i} className={`nf-digit nf-digit-${i}`}>
              {d}
            </span>
          ))}
        </div>

        {/* Headline */}
        <h2 className={`nf-headline ${cardVisible ? 'headline-in' : ''}`}>
          Oops! Page Not Found
        </h2>

        {/* Typewriter text */}
        <p className="nf-message">
          {typedText}
          <span className="nf-cursor">|</span>
        </p>

        {/* Buttons */}
        <div className={`notfound-actions ${cardVisible ? 'actions-in' : ''}`}>
          <Link
            to="/"
            className={`nf-btn nf-home ${homeBtn.hovered ? 'btn-hovered' : ''}`}
            onMouseEnter={homeBtn.onMouseEnter}
            onMouseLeave={homeBtn.onMouseLeave}
          >
            🏠 Back to Home
            <span className="btn-shine" />
          </Link>
          <Link
            to="/menu"
            className={`nf-btn nf-outline ${menuBtn.hovered ? 'btn-hovered' : ''}`}
            onMouseEnter={menuBtn.onMouseEnter}
            onMouseLeave={menuBtn.onMouseLeave}
          >
            🍕 Browse Menu
            <span className="btn-shine" />
          </Link>
        </div>

        {/* Fun tagline */}
        <p className={`nf-tagline ${cardVisible ? 'tagline-in' : ''}`}>
          Don't worry — our pizza is still hot 🔥
        </p>

      </div>
    </div>
  )
}

export default NotFound