import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

function isPathWithin(pathname, basePath) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`)
}

function getPostLoginPath(user, requestedLocation) {
  const requestedPath = requestedLocation?.pathname || ''
  const requestedDestination = requestedPath
    ? `${requestedPath}${requestedLocation.search || ''}${requestedLocation.hash || ''}`
    : ''

  const isAdminPath = isPathWithin(requestedPath, '/admin')
  const isStaffPath = isPathWithin(requestedPath, '/staff')

  const normalizedRole = String(user?.role || '').toLowerCase()

  switch (normalizedRole) {
    case 'admin':
      return isAdminPath || isStaffPath
        ? requestedDestination
        : '/admin'

    case 'staff':
      return isStaffPath
        ? requestedDestination
        : '/staff'

    case 'customer':
    default:
      return requestedPath &&
        !isAdminPath &&
        !isStaffPath &&
        requestedPath !== '/login' &&
        requestedPath !== '/signup'
        ? requestedDestination
        : '/shop'
  }
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [form, setForm] = useState({
    identifier: '',
    password: '',
  })
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const wasSentFromSettings =
    location.state?.from?.pathname === '/settings'

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) return

    setMessage('')
    setIsSubmitting(true)

    try {
      const authenticatedUser = await login({
        identifier: form.identifier.trim(),
        password: form.password,
      })

      navigate(
        getPostLoginPath(authenticatedUser, location.state?.from),
        { replace: true }
      )
    } catch (error) {
      setMessage(error.message || 'Login failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <img src="/lisha-logo.png" alt="Lisha Agrovita Agrovet" />
          <span>Nourish. Grow. Thrive.</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Good to see you again.</h1>
          <p>Sign in to access your Lisha Agrovita Agrovet account.</p>
        </div>

        {wasSentFromSettings && (
          <p className="auth-message auth-notice" role="status">
            Please sign in to open Settings.
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-identifier">Email address or phone number</label>
          <input
            id="login-identifier"
            name="identifier"
            type="text"
            placeholder="Email or phone number"
            value={form.identifier}
            onChange={handleChange}
            autoComplete="username"
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>

          <p style={{ marginTop: '4px', textAlign: 'right', fontSize: '0.86rem' }}>
            <Link to="/forgot-password" style={{ color: 'var(--ds-link)', fontWeight: 600 }}>
              Forgot password?
            </Link>
          </p>

          {message && (
            <p className="auth-message" role="alert">
              {message}
            </p>
          )}
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to website
        </Link>
      </section>

      <aside className="auth-side">
        <img
          className="auth-side-image"
          src="/images/services/crop-management.jpg"
          alt="A smiling farmer checking leafy crops on her farm"
        />
        <div className="auth-side-content">
          <span className="auth-side-label">LISHA AGROVITA AGROVET</span>
          <h2>Growing stronger farms, together.</h2>
          <p>
            Quality agricultural products, professional expertise
            and practical support for your farming journey.
          </p>
        </div>
      </aside>
    </main>
  )
}
