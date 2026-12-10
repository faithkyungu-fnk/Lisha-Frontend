import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'





import Navbar from './components/Navbar'

import Home from './pages/Home'
import About from './pages/About'
import Shop from './pages/Shop'
import Services from './pages/Services'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'

import { CartProvider } from './context/CartContext'

import './App.css'
import './theme.css'

function Placeholder({ title }) {
  return (
    <main className="placeholder-page">
      <div className="container">
        <h1>{title}</h1>
        <p>This page is currently being developed.</p>
      </div>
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

  function toggleTheme() {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light'
    )
  }

  return (
    <BrowserRouter>
      <CartProvider>
        <div className={`app-shell ${theme}`}>
          <Navbar
            theme={theme}
            toggleTheme={toggleTheme}
          />

          <Routes>
            <Route path="/" element={<Home />} />

            <Route path="/about" element={<About />} />

            <Route path="/shop" element={<Shop />} />

            <Route
              path="/shop/:id"
              element={<ProductDetails />}
            />

            <Route path="/cart" element={<Cart />} />

            <Route
              path="/services"
              element={<Services />}
            />

            <Route
              path="/training"
              element={<Placeholder title="Farmer Training" />}
            />

            <Route
              path="/contact"
              element={<Placeholder title="Contact Us" />}
            />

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
      </CartProvider>
    </BrowserRouter>
  )
}

export default App