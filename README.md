<div align="center">

# 🍕 PizzaZone

### A production-grade React SPA for online pizza ordering

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![React Router](https://img.shields.io/badge/React_Router-v7-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![License](https://img.shields.io/badge/License-MIT-green)](#)

[Live Demo](#) · [Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Architecture](#architecture)

</div>

---

## Overview

PizzaZone is a **fully frontend-only** pizza ordering SPA built with React 19 and Vite. It demonstrates production patterns including custom hooks, persistent cart, JWT-style auth simulation, animated UI, accessible components, and a clean service layer — all without requiring a backend.

All data persists to **localStorage** so the user experience survives page reloads: cart items, order history, user accounts, and contact messages are all retained.

---

## Features

| Feature | Details |
|---|---|
| 🛒 **Persistent Cart** | `useCart` custom hook backed by localStorage — survives page reloads |
| 🔐 **Auth Simulation** | Register/Login with password validation, strength meter, session restore on reload |
| 📦 **Order History** | My Orders page with live delivery status tracker (auto-refreshes every 5s) |
| 🍕 **Menu** | Real-time search with 300ms debounce, category filter, sort, size selector per pizza |
| ⭐ **Ratings** | Star rating display with review counts on every pizza card |
| 🎨 **3D Tilt Cards** | Mouse-tracking perspective tilt on pizza cards using rAF-throttled event handlers |
| 💫 **Scroll Animations** | IntersectionObserver-based staggered card entrance animations |
| 🔔 **Toast Notifications** | Animated toast stack on add-to-cart with auto-dismiss |
| 💀 **Skeleton Loading** | Shimmer skeleton screens while data loads |
| 📱 **Responsive** | Mobile-first, works on all screen sizes |
| ♿ **Accessible** | ARIA labels, keyboard navigation, role attributes, live regions |
| 🌐 **Contact Form** | Floating labels, char counter, confetti on success, localStorage persistence |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 (functional components, hooks) |
| Build tool | Vite 7 |
| Routing | React Router v7 |
| Styling | Pure CSS (custom properties, no CSS-in-JS, no Tailwind) |
| UI Library | Bootstrap 5 + react-bootstrap (navbar, grid) |
| State | React hooks + localStorage (no Redux/Zustand) |
| Data | Local JSON in `src/data/pizzas.js` (mirrors Django model shape) |

---

## Architecture

```
src/
├── App.jsx                     # Router, ProtectedRoute
├── main.jsx                    # Entry point
│
├── hooks/
│   ├── useCart.js              # Cart state + localStorage persistence
│   └── useLocalStorage.js      # Generic persistent state hook
│
├── data/
│   ├── pizzas.js               # Pizza menu (single source of truth)
│   └── constants.js            # CONTACT, BRAND constants
│
├── api.js                      # Simulated API service layer
│                               #   Identical call signatures to REST backend.
│                               #   Async delays simulate network. Auth, orders,
│                               #   reviews, contacts all persist to localStorage.
│
├── AuthContext.jsx             # Auth context (register/login/logout/session restore)
│
├── Home.jsx / Home.css         # Landing page
├── Menu.jsx / Menu.css         # Menu with search, filter, sort, 3D cards
├── Cart.jsx / Cart.css         # Multi-step checkout (cart → form → confirm)
├── OrderHistory.jsx            # My Orders with delivery progress tracker
├── OrderSuccess.jsx            # Post-order confirmation
├── Login.jsx / Register.jsx    # Auth pages with validation + pw strength
├── Contact.jsx / Contact.css   # Contact form with float labels
├── About.jsx / Gallery.jsx     # Info pages
├── Nav1.jsx / Nav1.css         # Sticky navbar, mobile drawer, user dropdown
├── Footer.jsx / Footer.css     # Site footer
└── NotFound.jsx                # 404 page
```

---

## Custom Hooks

| Hook | File | Purpose |
|---|---|---|
| `useCart` | `hooks/useCart.js` | Cart CRUD operations with localStorage persistence |
| `useLocalStorage` | `hooks/useLocalStorage.js` | Generic localStorage-backed state |
| `useDebounce` | `Menu.jsx` | Debounces search input (300ms) |
| `useTilt` | `Menu.jsx`, `Contact.jsx` | 3D mouse-tracking card tilt via rAF |
| `useScrollReveal` | `Menu.jsx`, `Home.jsx` | IntersectionObserver entrance animations |
| `useToast` | `Menu.jsx` | Toast notification stack with auto-dismiss |
| `useParallax` | `Home.jsx`, `Contact.jsx` | Scroll-based hero background parallax |
| `useCountUp` | `Home.jsx`, `Cart.jsx` | Animated counter for stats |
| `useFloatLabel` | `Cart.jsx` | Float-label form field focus/fill state |

---

## Simulated API Layer (`api.js`)

The `api.js` module provides a complete backend simulation:

```javascript
// Identical call signatures — swap for real backend by changing this one file
api.register({ username, email, password, password2, first_name })
api.login({ username, password })
api.logout()
api.me()

api.getPizzas({ category, search, ordering })   // → { count, results }
api.getPizza(id)

api.placeOrder(payload)                          // triggers simulated status progression
api.getMyOrders()
api.getOrder(id)

api.submitReview(pizzaId, { rating, comment })
api.sendContact({ name, email, subject, message })
```

**Order status simulation:** After placing an order, a background timer chain automatically transitions the order through `pending → confirmed → preparing → out → delivered` over ~50 seconds. The Order History page polls every 5 seconds and shows the real-time progress.

---

## Getting Started

```bash
# Clone / unzip the project
cd pizzazone_frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Open **http://localhost:5173** — no backend, no environment variables needed.

### Build for production

```bash
npm run build
# Output in dist/  — deploy to Vercel, Netlify, or GitHub Pages
```

### Deploy to GitHub Pages

```bash
# 1. Add to vite.config.js:
#    base: '/pizzazone/'

# 2. Push to GitHub

# 3. Run:
npm run build
npx gh-pages -d dist
```

---

## Key Patterns Demonstrated

**1. Service Layer abstraction** — all data operations go through `api.js`. Swapping to a real REST API means editing only that one file.

**2. Custom hook composition** — complex UI behaviour (`useTilt`, `useScrollReveal`, `useToast`) encapsulated in reusable hooks rather than inline logic.

**3. Persistent state without Redux** — `useLocalStorage` + React state handles all persistence needs cleanly.

**4. Accessible interactive UI** — ARIA roles, labels, keyboard navigation, and live regions throughout.

**5. Performance patterns** — `useMemo` for filtered pizza list, `useCallback` for event handlers, `requestAnimationFrame` throttling in `useTilt`, `IntersectionObserver` for lazy animations, `loading="lazy"` on images.

---

## License

MIT © 2025 PizzaZone
