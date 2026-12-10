
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'

import Home from './pages/Home.jsx'
import About from './pages/About'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Services from './pages/Services'
import Contact from './pages/Contact'

import { CartProvider } from './context/CartContext'

import './App.css'
import './theme.css'

function Placeholder({ title }) {
  return (
    <main style={{ padding: '80px 5%', textAlign: 'center' }}>
      <h1>{title}</h1>
      <p>This section is under development.</p>
    </main>
  )
}

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('lisha-theme') || 'light'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('lisha-theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme((current) =>
      current === 'light' ? 'dark' : 'light'
    )
  }

  return (
    <BrowserRouter>
      <CartProvider>
        <div className="app-shell">
          <Navbar
            theme={theme}
            toggleTheme={toggleTheme}
          />

          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/about" element={<About />} />

            <Route path="/services" element={<Services />} />

            <Route path="/shop" element={<Shop />} />

            <Route
              path="/shop/:id"
              element={<ProductDetails />}
            />

            <Route path="/cart" element={<Cart />} />

            <Route path="/contact" element={<Contact />} />

            <Route
              path="/training"
              element={<Placeholder title="Farmer Training" />}
            />

            <Route
              path="/login"
              element={<Placeholder title="Sign In" />}
            />

            <Route
              path="*"
              element={<Placeholder title="Page Not Found" />}
            />
          </Routes>
        </div>
      </CartProvider>
    </BrowserRouter>
  )
}
