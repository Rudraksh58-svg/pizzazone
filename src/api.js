/**
 * api.js  –  PizzaZone simulated API layer
 *
 * Replaces the Django REST backend with a fully client-side simulation.
 * All data persists to localStorage so it survives page reloads.
 *
 * Design goals:
 *   1. IDENTICAL call signatures to the backend api.js — zero changes in
 *      components that call api.login(), api.getPizzas(), api.placeOrder(), etc.
 *   2. Realistic async delays so the UI's loading/skeleton states render.
 *   3. Proper error throwing so existing catch() blocks in components work.
 *   4. Auth tokens stored exactly like JWT flow (access in memory, refresh in
 *      localStorage) so AuthContext.jsx needs zero changes.
 *
 * Storage keys:
 *   pz_users    – array of registered user objects
 *   pz_orders   – array of all placed orders
 *   pz_refresh  – "refresh token" (simulated, just the username)
 *   pz_user     – current user profile JSON
 */

import { PIZZAS } from './data/pizzas'

/* ── Simulated network delay ─────────────────────────────────────────────── */
const delay = (ms = 320) => new Promise(r => setTimeout(r, ms))

/* ── localStorage helpers ────────────────────────────────────────────────── */
const ls = {
  get:    (k, fallback = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback } catch { return fallback } },
  set:    (k, v)  => localStorage.setItem(k, JSON.stringify(v)),
  remove: (k)     => localStorage.removeItem(k),
}

/* ── In-memory "access token" (just the username, like JWT) ─────────────── */
let _accessUser = null

export const getRefresh   = ()  => localStorage.getItem('pz_refresh')
export const setRefresh   = (t) => localStorage.setItem('pz_refresh', t)
export const clearRefresh = ()  => localStorage.removeItem('pz_refresh')
export const getUser      = ()  => ls.get('pz_user')
export const setUser      = (u) => ls.set('pz_user', u)
export const clearUser    = ()  => ls.remove('pz_user')
export const setAccessToken   = (t) => { _accessUser = t }
export const clearAccessToken = ()  => { _accessUser = null }

/* ── User DB helpers ─────────────────────────────────────────────────────── */
const getUsers   = ()      => ls.get('pz_users', [])
const saveUsers  = (users) => ls.set('pz_users', users)
const findUser   = (username) => getUsers().find(u => u.username.toLowerCase() === username.toLowerCase())

/* ── Order DB helpers ────────────────────────────────────────────────────── */
const getOrders  = ()      => ls.get('pz_orders', [])
const saveOrders = (orders) => ls.set('pz_orders', orders)

/* ── Error factory ───────────────────────────────────────────────────────── */
function apiError(message, status = 400, data = {}) {
  const err = new Error(message)
  err.status = status
  err.data   = { detail: message, ...data }
  return err
}

/* ── Auth ────────────────────────────────────────────────────────────────── */
async function register({ username, email, password, password2, first_name = '', last_name = '' }) {
  await delay(500)

  if (!username?.trim())     throw apiError('Username is required.')
  if (!email?.trim())        throw apiError('Email is required.')
  if (!password)             throw apiError('Password is required.')
  if (password.length < 8)   throw apiError('Password must be at least 8 characters.')
  if (password !== password2) throw apiError('Passwords do not match.', 400, { password2: 'Passwords do not match.' })
  if (findUser(username))    throw apiError('This username is already taken.', 400, { username: 'This username is already taken.' })

  const users = getUsers()
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw apiError('An account with this email already exists.', 400, { email: 'An account with this email already exists.' })
  }

  const user = {
    id: Date.now(),
    username: username.trim(),
    email: email.trim(),
    first_name: first_name.trim(),
    last_name: last_name.trim(),
    date_joined: new Date().toISOString(),
    // NOTE: In a real app, NEVER store plaintext passwords. This is a
    // frontend-only simulation — no real auth is happening.
    _password: password,
  }
  saveUsers([...users, user])

  const publicUser = { id: user.id, username: user.username, email: user.email, first_name: user.first_name, last_name: user.last_name, full_name: `${user.first_name} ${user.last_name}`.trim() || user.username, date_joined: user.date_joined }
  setRefresh(username)
  setUser(publicUser)

  return {
    access:  `sim-access-${username}`,
    refresh: username,
    user:    publicUser,
    message: `Welcome to PizzaZone, ${first_name || username}! 🍕`,
  }
}

async function login({ username, password }) {
  await delay(600)
  const user = findUser(username)
  if (!user || user._password !== password) {
    throw apiError('No active account found with the given credentials.', 401, { detail: 'No active account found with the given credentials.' })
  }
  const publicUser = { id: user.id, username: user.username, email: user.email, first_name: user.first_name, last_name: user.last_name, full_name: `${user.first_name} ${user.last_name}`.trim() || user.username, date_joined: user.date_joined }
  setRefresh(username)
  setUser(publicUser)
  return { access: `sim-access-${username}`, refresh: username, user: publicUser }
}

async function logout() {
  await delay(200)
  clearRefresh()
  clearUser()
  clearAccessToken()
}

async function me() {
  await delay(200)
  const user = getUser()
  if (!user) throw apiError('Not authenticated.', 401)
  return user
}

/* ── Pizzas ──────────────────────────────────────────────────────────────── */
async function getPizzas(params = {}) {
  await delay(400)
  let list = [...PIZZAS].filter(p => p.is_available !== false)

  if (params.category && params.category !== 'All') {
    list = list.filter(p => p.category.toLowerCase() === params.category.toLowerCase())
  }
  if (params.is_featured === 'true' || params.is_featured === true) {
    list = list.filter(p => p.is_featured)
  }
  if (params.search) {
    const q = params.search.toLowerCase()
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
  }
  if (params.ordering === 'price')  list.sort((a, b) => a.price - b.price)
  if (params.ordering === '-price') list.sort((a, b) => b.price - a.price)
  if (params.ordering === 'name')   list.sort((a, b) => a.name.localeCompare(b.name))

  // Simulate paginated DRF response shape
  return { count: list.length, results: list }
}

async function getPizza(id) {
  await delay(300)
  const pizza = PIZZAS.find(p => p.id === Number(id))
  if (!pizza) throw apiError('Pizza not found.', 404)
  return pizza
}

/* ── Orders ──────────────────────────────────────────────────────────────── */
async function placeOrder(payload) {
  await delay(800)
  const orders = getOrders()
  const user   = getUser()
  const order  = {
    id:               Date.now(),
    ...payload,
    user_id:          user?.id || null,
    status:           'pending',
    created_at:       new Date().toISOString(),
    updated_at:       new Date().toISOString(),
    confirmed_at:     null,
    delivered_at:     null,
    total_price:      payload.items.reduce((s, i) => s + i.unit_price * i.quantity, 0),
    items: payload.items.map((item, idx) => ({
      id:         Date.now() + idx,
      pizza_name: item.pizza_name,
      size:       item.size,
      quantity:   item.quantity,
      unit_price: item.unit_price,
      subtotal:   item.unit_price * item.quantity,
    })),
  }
  saveOrders([order, ...orders])

  // Simulate status progression in the background
  _simulateOrderProgress(order.id)

  return order
}

async function getOrder(id) {
  await delay(300)
  const order = getOrders().find(o => o.id === Number(id))
  if (!order) throw apiError('Order not found.', 404)
  return order
}

async function getMyOrders() {
  await delay(450)
  const user   = getUser()
  const orders = getOrders()
  if (!user) throw apiError('Not authenticated.', 401)
  return orders.filter(o => o.user_id === user.id)
}

/* ── Contact ─────────────────────────────────────────────────────────────── */
async function sendContact(payload) {
  await delay(600)
  if (!payload.name?.trim())    throw apiError('Name is required.')
  if (!payload.email?.trim())   throw apiError('Email is required.')
  if (!payload.message?.trim()) throw apiError('Message is required.')
  // Store in localStorage for demo purposes
  const msgs = ls.get('pz_contacts', [])
  ls.set('pz_contacts', [{ id: Date.now(), ...payload, created_at: new Date().toISOString() }, ...msgs])
  return { message: "Your message has been received. We'll get back to you within 24 hours!" }
}

/* ── Order status simulation ─────────────────────────────────────────────── */
function _simulateOrderProgress(orderId) {
  const transitions = [
    { status: 'confirmed',  delay: 3000  },
    { status: 'preparing',  delay: 10000 },
    { status: 'out',        delay: 25000 },
    { status: 'delivered',  delay: 50000 },
  ]
  transitions.forEach(({ status, delay: d }) => {
    setTimeout(() => {
      const orders = getOrders()
      const idx    = orders.findIndex(o => o.id === orderId)
      if (idx === -1) return
      orders[idx] = {
        ...orders[idx],
        status,
        updated_at: new Date().toISOString(),
        ...(status === 'confirmed' ? { confirmed_at: new Date().toISOString() } : {}),
        ...(status === 'delivered' ? { delivered_at: new Date().toISOString() } : {}),
      }
      saveOrders(orders)
    }, d)
  })
}

/* ── Reviews ─────────────────────────────────────────────────────────────── */
async function submitReview(pizzaId, payload) {
  await delay(400)
  const user = getUser()
  if (!user) throw apiError('Authentication required to submit a review.', 401)
  const reviews = ls.get('pz_reviews', [])
  if (reviews.find(r => r.pizza_id === pizzaId && r.user_id === user.id)) {
    throw apiError('You have already reviewed this pizza.', 400)
  }
  const review = { id: Date.now(), pizza_id: pizzaId, user_id: user.id, username: user.username, ...payload, created_at: new Date().toISOString() }
  ls.set('pz_reviews', [review, ...reviews])
  return review
}

/* ── Public API object ───────────────────────────────────────────────────── */
const api = {
  register, login, logout, me,
  getPizzas, getPizza, submitReview,
  placeOrder, getOrder, getMyOrders,
  sendContact,
}

export default api
