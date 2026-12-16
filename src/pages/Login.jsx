import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [form, setForm] = useState({
    identifier: '',
    password: '',
  })
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setIsSubmitting(true)

    try {
      await login({
        identifier: form.identifier.trim(),
        password: form.password,
      })

      navigate('/', { replace: true })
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
          <img src="/lisha-logo.png" alt="Lisha Agrovet" />
          <span>Grow • Protect • Thrive</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Good to see you again.</h1>
          <p>Sign in to access your Lisha Agrovet account.</p>
        </div>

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
        <div>
          <span className="auth-side-label">LISHA AGROVET</span>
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
