/**
 * OrderHistory.jsx  –  My Orders page (frontend-only localStorage version)
 * Fetches from simulated api.getMyOrders() — no backend needed.
 */
import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from './api'
import Nav1 from './Nav1'
import Footer from './Footer'
import './OrderHistory.css'

const STATUS_META = {
  pending:   { label: 'Pending',          color: '#f59e0b', icon: '🕐', step: 1 },
  confirmed: { label: 'Confirmed',         color: '#3b82f6', icon: '✅', step: 2 },
  preparing: { label: 'Preparing',         color: '#8b5cf6', icon: '👨‍🍳', step: 3 },
  out:       { label: 'Out for Delivery',  color: '#f97316', icon: '🛵', step: 4 },
  delivered: { label: 'Delivered',         color: '#10b981', icon: '🎉', step: 5 },
  cancelled: { label: 'Cancelled',         color: '#ef4444', icon: '❌', step: 0 },
}
const DELIVERY_STEPS = ['Confirmed', 'Preparing', 'Out for Delivery', 'Delivered']

function DeliveryProgress({ status }) {
  const meta = STATUS_META[status] || STATUS_META.pending
  if (status === 'cancelled') return <div className="oh-cancelled-tag">Order Cancelled</div>
  const stepEmojis = ['✅', '👨‍🍳', '🛵', '🎉']
  return (
    <div className="oh-progress">
      {DELIVERY_STEPS.map((label, i) => {
        const stepNum = i + 2
        const done   = meta.step > stepNum
        const active = meta.step === stepNum
        return (
          <React.Fragment key={label}>
            <div className={`oh-step ${done ? 'oh-step-done' : ''} ${active ? 'oh-step-active' : ''}`}>
              <div className="oh-step-dot">
                {done ? '✓' : active ? stepEmojis[i] : ''}
              </div>
              <span className="oh-step-label">{label}</span>
            </div>
            {i < DELIVERY_STEPS.length - 1 && (
              <div className={`oh-step-line ${done ? 'oh-step-line-done' : ''}`} />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false)
  const meta = STATUS_META[order.status] || STATUS_META.pending
  const date = new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = new Date(order.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className={`oh-card ${expanded ? 'oh-card-expanded' : ''}`}>
      <div className="oh-card-header" onClick={() => setExpanded(p => !p)}>
        <div className="oh-card-left">
          <span className="oh-order-id">#{String(order.id).slice(-6).toUpperCase()}</span>
          <div className="oh-order-meta">
            <span className="oh-date">{date} · {time}</span>
            <span className="oh-items-count">
              {order.items?.reduce((s, i) => s + i.quantity, 0) ?? 0} item(s)
            </span>
          </div>
        </div>
        <div className="oh-card-right">
          <span className="oh-status-badge" style={{ background: `${meta.color}20`, color: meta.color, border: `1px solid ${meta.color}40` }}>
            {meta.icon} {meta.label}
          </span>
          <span className="oh-total">₹{Number(order.total_price).toLocaleString('en-IN')}</span>
          <button className="oh-expand-btn" aria-label={expanded ? 'Collapse' : 'Expand'}>
            {expanded ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="oh-card-body">
          <DeliveryProgress status={order.status} />
          <div className="oh-items">
            <h4 className="oh-items-title">Order Items</h4>
            {order.items?.map((item, i) => (
              <div className="oh-item-row" key={i}>
                <span className="oh-item-name">{item.pizza_name}</span>
                <span className="oh-item-size">({item.size})</span>
                <span className="oh-item-qty">× {item.quantity}</span>
                <span className="oh-item-price">₹{Number(item.subtotal).toLocaleString('en-IN')}</span>
              </div>
            ))}
            <div className="oh-items-total">
              <span>Total</span>
              <span>₹{Number(order.total_price).toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="oh-delivery-info">
            <h4>Delivery Details</h4>
            <p><strong>{order.customer_name}</strong> · {order.customer_phone}</p>
            <p>{order.delivery_address}, {order.city}{order.pincode ? ' – ' + order.pincode : ''}</p>
            {order.notes && <p className="oh-notes">📝 {order.notes}</p>}
          </div>
        </div>
      )}
    </div>
  )
}

export default function OrderHistory({ cartCount = 0 }) {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')

  const loadOrders = useCallback(() => {
    setLoading(true)
    api.getMyOrders()
      .then(data => setOrders(Array.isArray(data) ? data : (data.results ?? data)))
      .catch(err => setError(err.message || 'Failed to load orders.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadOrders() }, [loadOrders])

  // Auto-refresh every 5s to pick up simulated status changes
  useEffect(() => {
    const id = setInterval(loadOrders, 5000)
    return () => clearInterval(id)
  }, [loadOrders])

  return (
    <div className="oh-root">
      <Nav1 cartCount={cartCount} />
      <section className="oh-hero">
        <div className="oh-hero-content">
          <span className="oh-hero-badge">📦 Order History</span>
          <h1>Your <em>Orders</em></h1>
          <p>Track your deliveries and view past orders.</p>
        </div>
      </section>

      <section className="oh-container">
        {loading && (
          <div className="oh-loading">
            {[1,2,3].map(i => (
              <div className="oh-skeleton" key={i}>
                <div className="skel-line skel-wide" />
                <div className="skel-line skel-narrow" />
              </div>
            ))}
          </div>
        )}
        {!loading && error && (
          <div className="oh-error"><span>⚠️</span><p>{error}</p></div>
        )}
        {!loading && !error && orders.length === 0 && (
          <div className="oh-empty">
            <div className="oh-empty-icon">🍕</div>
            <h3>No orders yet</h3>
            <p>Your order history will appear here after your first purchase.</p>
            <Link to="/menu" className="oh-menu-btn">Browse Menu →</Link>
          </div>
        )}
        {!loading && !error && orders.length > 0 && (
          <div className="oh-list">
            <p className="oh-count">{orders.length} order{orders.length !== 1 ? 's' : ''} found</p>
            {orders.map(order => <OrderCard key={order.id} order={order} />)}
          </div>
        )}
      </section>
      <Footer />
    </div>
  )
}
