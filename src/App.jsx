
import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'

import Home from './pages/Home'
import About from './pages/About'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Services from './pages/Services'
import Contact from './pages/Contact'
import Training from './pages/Training'
import FAQ from './pages/FAQ'

import { CartProvider } from './context/CartContext'

import './App.css'
import './theme.css'

function Placeholder({ title }) {
  return (
    <main className="placeholder-page">
      <h1>{title}</h1>
      <p>This section is being prepared. Please check back soon.</p>
    </main>
  )
}

function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('lisha-theme') || 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('lisha-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  return (
    <CartProvider>
      <BrowserRouter>
        <div className="app">
          <Navbar
            theme={theme}
            toggleTheme={toggleTheme}
          />

          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/about" element={<About />} />

            <Route path="/services" element={<Services />} />

            <Route path="/training" element={<Training />} />

            <Route path="/faq" element={<FAQ />} />

            <Route path="/shop" element={<Shop />} />

            <Route
              path="/shop/:id"
              element={<ProductDetails />}
            />

            <Route path="/cart" element={<Cart />} />

            <Route path="/contact" element={<Contact />} />

            <Route
              path="/login"
              element={<Placeholder title="Login" />}
            />

            <Route
              path="*"
              element={<Placeholder title="Page Not Found" />}
            />
          </Routes>
        </div>
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
