import React, { useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import { useCart } from './hooks/useCart'
import Home          from './Home'
import About         from './About'
import Menu          from './Menu'
import Gallery       from './Gallery'
import Contact       from './Contact'
import Cart          from './Cart'
import OrderSuccess  from './OrderSuccess'
import OrderHistory  from './OrderHistory'
import NotFound      from './NotFound'
import Login         from './Login'
import Register      from './Register'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#fdf8f2' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '16px' }}>🍕</div>
        <p style={{ color: '#7a6a5a', fontFamily: 'Inter, sans-serif' }}>Loading…</p>
      </div>
    </div>
  )
  if (!user) return <Navigate to="/login" state={{ from: window.location.pathname }} replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  const [lastOrder, setLastOrder] = useState(null)
  const {
    cart, cartCount, totalPrice,
    addToCart, removeItem, increaseQty, decreaseQty, clearCart
  } = useCart()

  return (
    <Routes>
      <Route path="/"             element={<Home     cartCount={cartCount} />} />
      <Route path="/about"        element={<About    cartCount={cartCount} />} />
      <Route path="/About"        element={<About    cartCount={cartCount} />} />
      <Route path="/menu"         element={<Menu     cartCount={cartCount} addToCart={addToCart} cart={cart} />} />
      <Route path="/Menu"         element={<Menu     cartCount={cartCount} addToCart={addToCart} cart={cart} />} />
      <Route path="/gallery"      element={<Gallery  cartCount={cartCount} />} />
      <Route path="/Gallery"      element={<Gallery  cartCount={cartCount} />} />
      <Route path="/contact"      element={<Contact  cartCount={cartCount} />} />
      <Route path="/Contact"      element={<Contact  cartCount={cartCount} />} />
      <Route path="/cart"         element={
        <Cart
          cart={cart} increaseQty={increaseQty} decreaseQty={decreaseQty}
          removeItem={removeItem} totalPrice={totalPrice} cartCount={cartCount}
          clearCart={clearCart} setLastOrder={setLastOrder}
        />
      } />
      <Route path="/Cart"         element={
        <Cart
          cart={cart} increaseQty={increaseQty} decreaseQty={decreaseQty}
          removeItem={removeItem} totalPrice={totalPrice} cartCount={cartCount}
          clearCart={clearCart} setLastOrder={setLastOrder}
        />
      } />
      <Route path="/ordersuccess" element={<OrderSuccess lastOrder={lastOrder} />} />
      <Route path="/OrderSuccess" element={<OrderSuccess lastOrder={lastOrder} />} />
      <Route path="/orders"       element={
        <ProtectedRoute><OrderHistory cartCount={cartCount} /></ProtectedRoute>
      } />
      <Route path="/login"        element={user ? <Navigate to="/" replace /> : <Login    cartCount={cartCount} />} />
      <Route path="/register"     element={user ? <Navigate to="/" replace /> : <Register cartCount={cartCount} />} />
      <Route path="*"             element={<NotFound />} />
    </Routes>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </HashRouter>
  )
}
