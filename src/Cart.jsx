import React, { useState, useEffect, useRef, useCallback } from 'react'
import api from './api'
import './Cart.css'
import Nav1 from './Nav1'
import Footer from './Footer'
import { Link, useNavigate } from 'react-router-dom'

/* ══════════════════════════════════════════
   CUSTOM HOOKS
══════════════════════════════════════════ */

/**
 * useScrollReveal — adds .visible via IntersectionObserver
 */
function useScrollReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-scale, .reveal-left')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) }
      }),
      { threshold: 0.08 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [dep])
}

/**
 * useCartEntrance — staggered card mount animation
 * Returns Set of entered indices; re-fires when cartLength changes
 */
function useCartEntrance(cartLength) {
  const [entered, setEntered] = useState(new Set())
  useEffect(() => {
    setEntered(new Set())
    const timers = Array.from({ length: cartLength }, (_, i) =>
      setTimeout(() => setEntered((prev) => new Set([...prev, i])), 80 + i * 80)
    )
    return () => timers.forEach(clearTimeout)
  }, [cartLength])
  return entered
}

/**
 * useParallax — hero bg translateY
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
 * useQtyAnimation — fires a bump animation when qty changes
 */
function useQtyAnimation(qty) {
  const [bump, setBump] = useState(false)
  const isFirst = useRef(true)
  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return }
    setBump(true)
    const t = setTimeout(() => setBump(false), 350)
    return () => clearTimeout(t)
  }, [qty])
  return bump
}

/**
 * useFloatLabel — focused / filled states for form fields
 */
function useFloatLabel(value) {
  const [focused, setFocused] = useState(false)
  const filled = value?.trim().length > 0
  return { focused, setFocused, filled }
}

/**
 * useCountUp — animates a number from 0 to target
 */
function useCountUp(target, trigger) {
  const [val, setVal] = useState(target)
  const prev = useRef(target)
  useEffect(() => {
    if (prev.current === target) return
    const from = prev.current
    prev.current = target
    const dur  = 400
    const t0   = performance.now()
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(Math.round(from + (target - from) * eased))
      if (p < 1) requestAnimationFrame(tick)
      else setVal(target)
    }
    requestAnimationFrame(tick)
  }, [target, trigger])
  return val
}

/* ══════════════════════════════════════════
   FLOAT LABEL FIELD
══════════════════════════════════════════ */
function FloatField({ id, name, label, type = 'text', value, onChange, error, required, rows, placeholder, maxLength }) {
  const { focused, setFocused, filled } = useFloatLabel(value)
  const Tag = rows ? 'textarea' : 'input'

  return (
    <div className={`ff-group ${focused ? 'ff-focused' : ''} ${filled ? 'ff-filled' : ''} ${error ? 'ff-error' : ''}`}>
      <Tag
        id={id} name={name} type={type} rows={rows}
        value={value} onChange={onChange} maxLength={maxLength}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder=" " autoComplete="off"
      />
      <label htmlFor={id}>
        {label}{required && <span className="ff-req"> *</span>}
      </label>
      {placeholder && !filled && !focused && (
        <span className="ff-ph">{placeholder}</span>
      )}
      {error && <span className="ff-error-msg">{error}</span>}
    </div>
  )
}

/* ══════════════════════════════════════════
   CART ITEM CARD
   Each card manages its own hover + qty bump animation
══════════════════════════════════════════ */
function CartCard({ item, index, isEntered, onIncrease, onDecrease, onRemove }) {
  const [hovered,    setHovered]    = useState(false)
  const [removing,   setRemoving]   = useState(false)
  const [ripples,    setRipples]    = useState([])
  const rippleId = useRef(0)
  const qtyBump = useQtyAnimation(item.quantity)

  const handleRemove = () => {
    setRemoving(true)
    setTimeout(() => onRemove(`${item.id}-${item.size}`), 380)
  }

  const spawnRipple = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const id = ++rippleId.current
    setRipples((prev) => [...prev, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }])
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600)
  }

  const cartKey = `${item.id}-${item.size}`

  return (
    <div
      className={`cart-card ${isEntered ? 'card-entered' : ''} ${removing ? 'card-removing' : ''}`}
      style={{ '--card-i': index }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div className="cc-img-wrap">
        <img src={`${item.image}?w=300&q=85`} alt={item.name} loading="lazy" />
        <div className={`cc-img-overlay ${hovered ? 'overlay-on' : ''}`} />
        {item.size && (
          <span className="cc-size-badge">📏 {item.size}</span>
        )}
      </div>

      {/* Details */}
      <div className="cart-details">
        <div className="cart-details-top">
          <h3>{item.name}</h3>
          <span className={`cart-cat-tag ${item.category === 'Veg' ? 'veg' : 'nonveg'}`}>
            {item.category}
          </span>
        </div>

        <p className="cart-unit-price">₹{item.price} per pizza</p>

        {/* Qty controls */}
        <div className="qty-controls">
          <button
            onClick={(e) => { spawnRipple(e); onDecrease(cartKey) }}
            aria-label="Decrease"
            className="qty-btn"
          >
            <span>−</span>
          </button>

          <span className={`qty-num ${qtyBump ? 'qty-bump' : ''}`}>
            {item.quantity}
          </span>

          <button
            onClick={(e) => { spawnRipple(e); onIncrease(cartKey) }}
            aria-label="Increase"
            className="qty-btn"
          >
            <span>+</span>
            {ripples.map((r) => (
              <span
                key={r.id}
                className="qty-ripple"
                style={{ left: r.x, top: r.y }}
              />
            ))}
          </button>
        </div>

        {/* Footer row */}
        <div className="cart-card-footer">
          <p className="subtotal">₹{item.price * item.quantity}</p>
          <button className="remove-btn" onClick={handleRemove}>
            <span className="rm-icon">🗑</span>
            Remove
          </button>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════
   STEP INDICATOR
   — activeStep driven by useState('cart' | 'checkout')
══════════════════════════════════════════ */
function StepIndicator({ step }) {
  const steps = [
    { id: 'cart',     label: 'Cart',    num: '1' },
    { id: 'checkout', label: 'Details', num: '2' },
    { id: 'done',     label: 'Done',    num: '3' },
  ]
  const activeIdx = steps.findIndex((s) => s.id === step)

  return (
    <div className="step-indicator">
      {steps.map((s, i) => {
        const isDone   = i < activeIdx
        const isActive = i === activeIdx
        return (
          <React.Fragment key={s.id}>
            <div className={`step ${isActive ? 'step-active' : ''} ${isDone ? 'step-done' : ''}`}>
              <span className="step-num">
                {isDone ? '✓' : s.num}
              </span>
              <span className="step-label">{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`step-line ${isDone ? 'line-done' : ''}`}>
                <div className={`step-line-fill ${isDone ? 'line-fill-run' : ''}`} />
              </div>
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

/* ══════════════════════════════════════════
   ORDER SUMMARY BOX
   — totalPrice animated by useCountUp
══════════════════════════════════════════ */
function SummaryBox({ cartCount, totalPrice, onCheckout }) {
  const animatedTotal = useCountUp(totalPrice, cartCount)
  const [checkoutFlash, setCheckoutFlash] = useState(false)

  const handleCheckout = () => {
    setCheckoutFlash(true)
    setTimeout(() => { setCheckoutFlash(false); onCheckout() }, 320)
  }

  return (
    <div className="cart-summary">
      <div className="summary-box reveal-scale">
        <h3 className="summary-title">Order Summary</h3>

        <div className="summary-row">
          <span>Items ({cartCount})</span>
          <span className="summary-val">₹{animatedTotal}</span>
        </div>
        <div className="summary-row">
          <span>Delivery</span>
          <span className="free-tag">FREE 🎉</span>
        </div>
        {totalPrice > 0 && (
          <div className="summary-row savings-row">
            <span>You save</span>
            <span className="savings-val">₹{Math.round(totalPrice * 0.1)}</span>
          </div>
        )}

        <div className="summary-divider" />

        <div className="summary-row total-row">
          <span>Total</span>
          <span className="total-val">₹{animatedTotal}</span>
        </div>

        <button
          className={`checkout-btn ${checkoutFlash ? 'btn-flash' : ''}`}
          onClick={handleCheckout}
        >
          Proceed to Checkout →
          <span className="checkout-shimmer" />
        </button>

        <Link to="/menu" className="continue-link">+ Add more items</Link>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
function Cart({ cart, increaseQty, decreaseQty, removeItem, totalPrice, cartCount, clearCart, setLastOrder }) {
  const navigate = useNavigate()

  /* Step state — drives hero title, step indicator, and section rendering */
  const [step, setStep] = useState('cart') // 'cart' | 'checkout'

  /* Form state */
  const [form,   setForm]   = useState({ name: '', phone: '', address: '', city: '', note: '' })
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)

  /* Hero entrance */
  const [heroVisible, setHeroVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setHeroVisible(true), 80)
    return () => clearTimeout(t)
  }, [])

  /* Step-change transition */
  const [stepTransition, setStepTransition] = useState(false)
  const goToStep = (newStep) => {
    setStepTransition(true)
    setTimeout(() => { setStep(newStep); setStepTransition(false) }, 300)
  }

  const parallaxOffset = useParallax(0.2)
  const enteredCards   = useCartEntrance(cart.length)
  useScrollReveal(step)

  /* ── Form handlers ── */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }, [errors])

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Full name is required'
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone.trim()))
      e.phone   = 'Enter a valid 10-digit number'
    if (!form.address.trim()) e.address = 'Delivery address is required'
    if (!form.city.trim())    e.city    = 'City is required'
    return e
  }

  const handlePlaceOrder = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      const box = document.querySelector('.checkout-form-box')
      if (box) { box.classList.add('form-shake'); setTimeout(() => box.classList.remove('form-shake'), 500) }
      return
    }
    setPlacing(true)
    const payload = {
      customer_name:    form.name,
      customer_phone:   form.phone,
      delivery_address: form.address,
      city:             form.city,
      pincode:          form.pincode || '',
      notes:            form.notes  || '',
      items: cart.map((item) => ({
        pizza_id:   item.id,
        pizza_name: item.name,
        size:       item.size || 'Small',
        quantity:   item.quantity,
        unit_price: item.price,
      })),
    }
    api.placeOrder(payload)
      .then((order) => {
        setLastOrder({ items: cart, total: totalPrice, customer: form, orderId: order.id })
        clearCart()
        navigate('/ordersuccess')
      })
      .catch((err) => {
        console.error('Order failed:', err)
        alert('Something went wrong placing your order. Please check your details and try again.')
      })
      .finally(() => setPlacing(false))
  }

  const heroTitle = step === 'cart' ? 'Your Cart 🛒' : 'Checkout 📋'

  return (
    <div className="cart-root">
      <Nav1 cartCount={cartCount} />

      {/* ══════════════════════
          HERO
      ══════════════════════ */}
      <section className="cart-hero">
        <div
          className="cart-hero-bg"
          style={{ transform: `translateY(${parallaxOffset}px)` }}
          aria-hidden="true"
        />
        <div className="cart-hero-gradient" aria-hidden="true" />

        <div className={`cart-hero-content ${heroVisible ? 'hero-in' : ''}`}>
          <span className="ch-badge">
            <span className="ch-dot" />
            {step === 'cart' ? `${cartCount} item${cartCount !== 1 ? 's' : ''} in your cart` : 'Almost there!'}
          </span>

          <h1 className="cart-hero-title">
            {step === 'cart' ? (
              <>
                <span className="cht-1">Your</span>
                <span className="cht-2">Cart</span>
              </>
            ) : (
              <>
                <span className="cht-1">Check</span>
                <span className="cht-2">out</span>
              </>
            )}
          </h1>

          {/* Step indicator inside hero */}
          <StepIndicator step={step} />
        </div>
      </section>

      {/* ══════════════════════
          MAIN CONTENT
      ══════════════════════ */}
      <section className={`cart-container ${stepTransition ? 'section-exit' : 'section-enter'}`}>

        {/* ── EMPTY STATE ── */}
        {cart.length === 0 && (
          <div className="empty-cart reveal">
            <div className="empty-icon">🍕</div>
            <h3>Your cart is empty!</h3>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/menu" className="browse-btn">Browse Menu 🍕</Link>
          </div>
        )}

        {/* ── CART STEP ── */}
        {cart.length > 0 && step === 'cart' && (
          <>
            <div className="cart-items">
              {cart.map((item, i) => (
                <CartCard
                  key={`${item.id}-${item.size}`}
                  item={item}
                  index={i}
                  isEntered={enteredCards.has(i)}
                  onIncrease={increaseQty}
                  onDecrease={decreaseQty}
                  onRemove={removeItem}
                />
              ))}
            </div>

            <SummaryBox
              cartCount={cartCount}
              totalPrice={totalPrice}
              onCheckout={() => goToStep('checkout')}
            />
          </>
        )}

        {/* ── CHECKOUT STEP ── */}
        {cart.length > 0 && step === 'checkout' && (
          <div className="checkout-layout">
            {/* Delivery form */}
            <div className="checkout-form-box reveal">
              <div className="cfb-header">
                <span className="cfb-badge">✦ Step 2</span>
                <h2>Delivery <em>Details</em></h2>
                <p>We'll deliver hot pizza to your door in 30 minutes.</p>
              </div>

              <div className="form-row">
                <FloatField id="name" name="name" label="Full Name" required
                  value={form.name} onChange={handleChange} error={errors.name} />
                <FloatField id="phone" name="phone" label="Phone Number" type="tel" required
                  value={form.phone} onChange={handleChange} error={errors.phone} maxLength={10} />
              </div>

              <FloatField id="address" name="address" label="Delivery Address" required rows={2}
                value={form.address} onChange={handleChange} error={errors.address} />

              <div className="form-row">
                <FloatField id="city" name="city" label="City" required
                  value={form.city} onChange={handleChange} error={errors.city} />
                <FloatField id="note" name="note" label="Special Instructions"
                  value={form.note} onChange={handleChange} />
              </div>

              <div className="checkout-actions">
                <button className="back-btn" onClick={() => goToStep('cart')}>← Back</button>
                <button
                  className={`place-order-btn ${placing ? 'btn-placing' : ''}`}
                  onClick={handlePlaceOrder}
                  disabled={placing}
                >
                  {placing ? (
                    <><span className="btn-spinner" /> Placing Order…</>
                  ) : 'Place Order 🍕'}
                  <span className="order-shimmer" />
                </button>
              </div>
            </div>

            {/* Mini summary */}
            <div className="checkout-mini-summary reveal-scale">
              <h3>Your Order</h3>
              <div className="mini-items">
                {cart.map((item, i) => (
                  <div
                    className="mini-item"
                    key={`${item.id}-${item.size}`}
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <span className="mini-name">
                      {item.name}
                      {item.size ? ` (${item.size})` : ''} × {item.quantity}
                    </span>
                    <span className="mini-price">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="mini-divider" />
              <div className="mini-item mini-total">
                <span>Total</span>
                <span>₹{totalPrice}</span>
              </div>
              <div className="mini-delivery">
                <span className="mini-delivery-dot" />
                🚀 Free delivery · Est. 30 min
              </div>
            </div>
          </div>
        )}
      </section>

      <Footer />
    </div>
  )
}

export default Cart