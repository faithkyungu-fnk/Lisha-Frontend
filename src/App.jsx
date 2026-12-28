import { lazy, Suspense, useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'

import Navbar from './components/Navbar'
import BackButton from './components/BackButton'
import { revealTheme } from './components/ui/revealTheme'

import ProtectedRoute from './routes/ProtectedRoute'
import { CartProvider } from './context/CartContext'

import './App.css'
import './theme.css'

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Shop = lazy(() => import('./pages/Shop'))
const ProductDetails = lazy(() => import('./pages/ProductDetails'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Services = lazy(() => import('./pages/Services'))
const Contact = lazy(() => import('./pages/Contact'))
const Training = lazy(() => import('./pages/Training'))
const FAQ = lazy(() => import('./pages/FAQ'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Settings = lazy(() => import('./pages/Settings'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))
const StaffDashboard = lazy(() => import('./pages/StaffDashboard'))
const CustomerBookings = lazy(() => import('./pages/CustomerBookings'))

function Placeholder({ title }) {
  return (
    <main className="placeholder-page">
      <h1>{title}</h1>
      <p>This section is being prepared. Please check back soon.</p>
    </main>
  )
}

function RouteLoading() {
  return (
    <main className="route-loading" role="status" aria-live="polite">
      Loading page...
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
      {!isPortalPage && <BackButton />}

      <Suspense fallback={<RouteLoading />}>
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
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={['customer', 'staff', 'admin']}>
                <Settings theme={theme} toggleTheme={toggleTheme} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerBookings />
              </ProtectedRoute>
            }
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
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Placeholder title="Page Not Found" />}
          />
        </Routes>
      </Suspense>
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

  const toggleTheme = (event) => {
    revealTheme(
      () =>
        setTheme((currentTheme) =>
          currentTheme === 'light' ? 'dark' : 'light'
        ),
      event?.currentTarget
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
