import React, { useState, useEffect, useRef } from 'react'
import './Nav1.css'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

const navLinks = [
  { to: '/',        label: 'Home',       end: true  },
  { to: '/about',   label: 'About',      end: false },
  { to: '/menu',    label: 'Menu',       end: false },
  { to: '/gallery', label: 'Gallery',    end: false },
  { to: '/contact', label: 'Contact Us', end: false },
]

function Nav1({ cartCount = 0, scrollDuration = 300 }) {
  const { user, logout }            = useAuth()
  const navigate                    = useNavigate()
  const [menuOpen,   setMenuOpen]   = useState(false)
  const [scrolled,   setScrolled]   = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [prevCount,  setPrevCount]  = useState(cartCount)
  const [cartBump,   setCartBump]   = useState(false)
  const [ripples,    setRipples]    = useState([])
  const [userMenu,   setUserMenu]   = useState(false)
  const rippleId    = useRef(0)
  const userMenuRef = useRef(null)

  useEffect(() => {
    const t = setTimeout(() => setNavVisible(true), 60)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (cartCount !== prevCount) {
      setCartBump(true)
      setPrevCount(cartCount)
      const t = setTimeout(() => setCartBump(false), 420)
      return () => clearTimeout(t)
    }
  }, [cartCount, prevCount])

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenu(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleOrderClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const id   = ++rippleId.current
    setRipples(prev => [...prev, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }])
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 640)
  }

  const closeMenu   = ()  => setMenuOpen(false)

  const handleLogout = async () => {
    setUserMenu(false)
    await logout()
    navigate('/')
  }

  const initials = user
    ? (user.first_name ? user.first_name[0] : user.username[0]).toUpperCase()
    : ''

  return (
    <>
      <header
        className={['navbar-root', scrolled ? 'scrolled' : '', navVisible ? 'nav-visible' : ''].join(' ').trim()}
        style={{ '--scroll-duration': `${scrollDuration}ms` }}
      >
        <div className="navbar-inner">
          <NavLink className={`brand ${navVisible ? 'brand-visible' : ''}`} to="/" onClick={closeMenu}>
            <span className="brand-icon">🍕</span>
            <span className="brand-text">PizzaZone</span>
          </NavLink>

          <nav className="desktop-nav">
            {navLinks.map(({ to, label, end }, i) => (
              <NavLink
                key={to} to={to} end={end}
                style={{ animationDelay: `${100 + i * 70}ms` }}
                className={({ isActive }) =>
                  ['dlink', isActive ? 'dlink-active' : '', navVisible ? 'link-in' : ''].join(' ').trim()
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className={`navbar-right ${navVisible ? 'right-in' : ''}`}>
            <NavLink to="/menu" className="order-btn" onClick={(e) => { handleOrderClick(e); closeMenu() }}>
              Order Now
              {ripples.map(r => <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />)}
            </NavLink>

            <NavLink
              to="/cart"
              className={`cart-btn ${cartBump ? 'cart-bump' : ''}`}
              onClick={closeMenu}
              aria-label="Cart"
            >
              <span className="cart-icon-emoji">🛒</span>
              {cartCount > 0 && (
                <span className={`cart-count ${cartBump ? 'count-bump' : ''}`}>{cartCount}</span>
              )}
            </NavLink>

            {user ? (
              <div className="user-menu-wrap" ref={userMenuRef}>
                <button
                  className="user-avatar-btn"
                  onClick={() => setUserMenu(p => !p)}
                  aria-label="User menu"
                  aria-expanded={userMenu}
                >
                  <span className="user-avatar">{initials}</span>
                </button>
                {userMenu && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <span className="user-dropdown-name">{user.first_name || user.username}</span>
                      <span className="user-dropdown-email">{user.email}</span>
                    </div>
                    <NavLink
                      to="/orders"
                      className="user-dropdown-link"
                      onClick={() => setUserMenu(false)}
                    >
                      📦 My Orders
                    </NavLink>
                    <button className="user-dropdown-logout" onClick={handleLogout}>
                      🚪 Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <NavLink to="/login" className="nav-login-btn" onClick={closeMenu}>Sign In</NavLink>
            )}

            <button
              className={`hamburger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen(prev => !prev)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
        <div className="scroll-bar" />
      </header>

      {menuOpen && <div className="drawer-backdrop" onClick={closeMenu} />}

      <div className={`mobile-drawer ${menuOpen ? 'drawer-open' : ''}`}>
        <div className="drawer-header">
          <span className="drawer-brand">🍕 PizzaZone</span>
          <button className="drawer-close" onClick={closeMenu} aria-label="Close menu">✕</button>
        </div>

        {user && (
          <div className="drawer-user-info">
            <span className="drawer-user-avatar">{initials}</span>
            <div>
              <div className="drawer-user-name">{user.first_name || user.username}</div>
              <div className="drawer-user-email">{user.email}</div>
            </div>
          </div>
        )}

        <nav className="drawer-nav">
          {navLinks.map(({ to, label, end }, i) => (
            <NavLink
              key={to} to={to} end={end}
              style={{ transitionDelay: menuOpen ? `${i * 55}ms` : '0ms' }}
              className={({ isActive }) =>
                ['mlink', isActive ? 'mlink-active' : '', menuOpen ? 'mlink-slide' : ''].join(' ').trim()
              }
              onClick={closeMenu}
            >
              {label}
            </NavLink>
          ))}
          {user && (
            <NavLink
              to="/orders"
              className={({ isActive }) => ['mlink', isActive ? 'mlink-active' : '', menuOpen ? 'mlink-slide' : ''].join(' ').trim()}
              onClick={closeMenu}
              style={{ transitionDelay: menuOpen ? `${navLinks.length * 55}ms` : '0ms' }}
            >
              📦 My Orders
            </NavLink>
          )}
        </nav>

        <div className="drawer-footer">
          <NavLink to="/cart" className="drawer-cart-btn" onClick={closeMenu}>
            🛒 Cart {cartCount > 0 && <span className="drawer-cart-count">{cartCount}</span>}
          </NavLink>
          <NavLink to="/menu" className="drawer-order-btn" onClick={closeMenu}>Order Now 🍕</NavLink>
          {user ? (
            <button className="drawer-logout-btn" onClick={handleLogout}>🚪 Sign Out</button>
          ) : (
            <NavLink to="/login" className="drawer-login-btn" onClick={closeMenu}>Sign In</NavLink>
          )}
        </div>
      </div>
    </>
  )
}

export default Nav1
