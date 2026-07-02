/**
 * useCart.js  –  Cart state manager with localStorage persistence.
 *
 * Provides:
 *   cart, cartCount, totalPrice,
 *   addToCart, removeItem, increaseQty, decreaseQty, clearCart
 *
 * Each cart item key = `${pizza.id}-${pizza.size}` so the same pizza
 * in different sizes counts as separate items.
 */
import { useLocalStorage } from './useLocalStorage'

export function useCart() {
  const [cart, setCart] = useLocalStorage('pz_cart', [])

  const addToCart = (pizza) => {
    setCart(prev => {
      const key = `${pizza.id}-${pizza.size}`
      const hit  = prev.find(i => `${i.id}-${i.size}` === key)
      return hit
        ? prev.map(i => `${i.id}-${i.size}` === key ? { ...i, quantity: i.quantity + 1 } : i)
        : [...prev, { ...pizza, quantity: 1 }]
    })
  }

  const increaseQty = (key) =>
    setCart(prev => prev.map(i => `${i.id}-${i.size}` === key ? { ...i, quantity: i.quantity + 1 } : i))

  const decreaseQty = (key) =>
    setCart(prev =>
      prev.map(i => `${i.id}-${i.size}` === key ? { ...i, quantity: i.quantity - 1 } : i)
          .filter(i => i.quantity > 0)
    )

  const removeItem  = (key) => setCart(prev => prev.filter(i => `${i.id}-${i.size}` !== key))
  const clearCart   = ()    => setCart([])

  const cartCount  = cart.reduce((s, i) => s + i.quantity, 0)
  const totalPrice = cart.reduce((s, i) => s + i.price * i.quantity, 0)

  return { cart, cartCount, totalPrice, addToCart, removeItem, increaseQty, decreaseQty, clearCart }
}
