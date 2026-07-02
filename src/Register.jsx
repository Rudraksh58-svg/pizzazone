import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import './Auth.css'

// ── Defined OUTSIDE Register to prevent re-mount on each keystroke ──
function Field({ id, label, icon, type = 'text', placeholder, value, onChange, error }) {
  return (
    <div className={`auth-field ${error ? 'auth-field-error' : ''}`}>
      <label htmlFor={id} className="auth-label">{label}</label>
      <div className="auth-input-wrap">
        <span className="auth-input-icon">{icon}</span>
        <input
          id={id}
          name={id}
          type={type}
          className="auth-input"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={id}
        />
      </div>
      {error && <p className="auth-field-msg">{error}</p>}
    </div>
  )
}

export default function Register() {
  const { register } = useAuth()
  const navigate     = useNavigate()

  const [form, setForm] = useState({
    first_name: '', last_name: '', username: '',
    email: '', password: '', password2: '',
  })
  const [errors,  setErrors]  = useState({})
  const [apiErr,  setApiErr]  = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw,  setShowPw]  = useState(false)
  const [showPw2, setShowPw2] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
    setApiErr('')
  }

  const validate = () => {
    const errs = {}
    if (!form.first_name.trim()) errs.first_name = 'First name is required.'
    if (!form.username.trim())   errs.username   = 'Username is required.'
    if (!form.email.trim())      errs.email      = 'Email is required.'
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email.'
    if (!form.password)          errs.password   = 'Password is required.'
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters.'
    if (!form.password2)         errs.password2  = 'Please confirm your password.'
    else if (form.password !== form.password2) errs.password2 = 'Passwords do not match.'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (err) {
      if (err.data && typeof err.data === 'object') {
        const fieldErrs = {}
        for (const [key, val] of Object.entries(err.data)) {
          fieldErrs[key] = Array.isArray(val) ? val[0] : String(val)
        }
        if (Object.keys(fieldErrs).length) { setErrors(fieldErrs); return }
      }
      setApiErr(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const pwStrength = () => {
    const p = form.password
    if (!p) return 0
    let s = 0
    if (p.length >= 8)           s++
    if (/[A-Z]/.test(p))         s++
    if (/[0-9]/.test(p))         s++
    if (/[^A-Za-z0-9]/.test(p))  s++
    return s
  }
  const strength    = pwStrength()
  const strengthLbl = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
  const strengthCls = ['', 'pw-weak', 'pw-fair', 'pw-good', 'pw-strong'][strength]

  return (
    <div className="auth-page">
      <div className="auth-blob auth-blob-1" />
      <div className="auth-blob auth-blob-2" />
      <div className="auth-blob auth-blob-3" />

      <div className="auth-card auth-card-register">
        <div className="auth-card-header">
          <Link to="/" className="auth-logo">
            <span className="auth-logo-icon">🍕</span>
            <span className="auth-logo-text">PizzaZone</span>
          </Link>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join us for the best pizzas in town!</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {apiErr && (
            <div className="auth-alert auth-alert-error">
              <span className="auth-alert-icon">⚠️</span>
              {apiErr}
            </div>
          )}

          {/* Name row */}
          <div className="auth-row">
            <Field
              id="first_name" label="First Name" icon="👤"
              placeholder="First name"
              value={form.first_name} onChange={handleChange} error={errors.first_name}
            />
            <Field
              id="last_name" label="Last Name" icon="👤"
              placeholder="Last name (optional)"
              value={form.last_name} onChange={handleChange} error={errors.last_name}
            />
          </div>

          <Field
            id="username" label="Username" icon="🏷️"
            placeholder="Choose a username"
            value={form.username} onChange={handleChange} error={errors.username}
          />
          <Field
            id="email" label="Email" icon="📧"
            placeholder="your@email.com" type="email"
            value={form.email} onChange={handleChange} error={errors.email}
          />

          {/* Password with strength meter */}
          <div className={`auth-field ${errors.password ? 'auth-field-error' : ''}`}>
            <label htmlFor="password" className="auth-label">Password</label>
            <div className="auth-input-wrap">
              <span className="auth-input-icon">🔒</span>
              <input
                id="password"
                name="password"
                type={showPw ? 'text' : 'password'}
                className="auth-input"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button type="button" className="auth-pw-toggle" onClick={() => setShowPw(p => !p)}>
                {showPw ? '🙈' : '👁️'}
              </button>
            </div>
            {form.password && (
              <div className="pw-strength">
                <div className={`pw-strength-bar ${strengthCls}`}>
                  {[1, 2, 3, 4].map(n => (
                    <div key={n} className={`pw-segment ${strength >= n ? 'active' : ''}`} />
                  ))}
                </div>
                <span className={`pw-strength-label ${strengthCls}`}>{strengthLbl}</span>
              </div>
            )}
            {errors.password && <p className="auth-field-msg">{errors.password}</p>}
          </div>

          {/* Confirm password */}
          <div className={`auth-field ${errors.password2 ? 'auth-field-error' : ''}`}>
            <label htmlFor="password2" className="auth-label">Confirm Password</label>
            <div className="auth-input-wrap">
              <span className="auth-input-icon">🔒</span>
              <input
                id="password2"
                name="password2"
                type={showPw2 ? 'text' : 'password'}
                className="auth-input"
                placeholder="Repeat your password"
                value={form.password2}
                onChange={handleChange}
                autoComplete="new-password"
              />
              <button type="button" className="auth-pw-toggle" onClick={() => setShowPw2(p => !p)}>
                {showPw2 ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password2 && <p className="auth-field-msg">{errors.password2}</p>}
          </div>

          <button
            type="submit"
            className={`auth-submit-btn ${loading ? 'auth-submit-loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <><span className="auth-spinner" /> Creating Account…</>
            ) : (
              'Create Account 🍕'
            )}
          </button>
        </form>

        <div className="auth-card-footer">
          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login" className="auth-switch-link">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}