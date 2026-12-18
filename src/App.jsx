import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'

import Navbar from './components/Navbar'

import Home from './pages/Home'
import About from './pages/About'
import Shop from './pages/Shop'
import ProductDetails from './pages/ProductDetails'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Services from './pages/Services'
import Contact from './pages/Contact'
import Training from './pages/Training'
import FAQ from './pages/FAQ'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Settings from './pages/Settings'
import AdminDashboard from './pages/AdminDashboard'

import ProtectedRoute from './routes/ProtectedRoute'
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

function AppContent({ theme, toggleTheme }) {
  const location = useLocation()
  const isPortalPage =
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/staff')

  return (
    <div className="app">
      {!isPortalPage && <Navbar />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/training" element={<Training />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/settings"
          element={<Settings theme={theme} toggleTheme={toggleTheme} />}
        />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff/*"
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <Placeholder title="Staff Portal" />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Placeholder title="Page Not Found" />}
        />
      </Routes>
    </div>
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
        <AppContent
          theme={theme}
          toggleTheme={toggleTheme}
        />
      </BrowserRouter>
    </CartProvider>
  )
}

export default App
