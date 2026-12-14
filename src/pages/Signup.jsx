
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Auth.css'

export default function Signup() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })

  const [message, setMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (form.password.length < 8) {
      setMessage('Your password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setMessage('Your passwords do not match. Please check them.')
      return
    }

    setMessage(
      'Your details are valid. Account registration will be activated when the backend is connected.'
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-card signup-card">
        <div className="auth-brand">
          <img src="/lisha-logo.png" alt="Lisha Agrivita" />
          <span>Grow • Protect • Thrive</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">JOIN OUR COMMUNITY</span>
          <h1>Create your account.</h1>
          <p>
            Join Lisha Agrivita and make managing your farming needs easier.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="signup-name">Full name</label>
          <input
            id="signup-name"
            name="fullName"
            type="text"
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          <label htmlFor="signup-email">Email address</label>
          <input
            id="signup-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label htmlFor="signup-phone">Phone number</label>
          <input
            id="signup-phone"
            name="phone"
            type="tel"
            placeholder="e.g. 0712345678"
            value={form.phone}
            onChange={handleChange}
            autoComplete="tel"
            required
          />

          <label htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            name="password"
            type="password"
            placeholder="At least 8 characters"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            required
          />

          <label htmlFor="signup-confirm">Confirm password</label>
          <input
            id="signup-confirm"
            name="confirmPassword"
            type="password"
            placeholder="Enter your password again"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            required
          />

          <button type="submit" className="auth-submit">
            Create Account
          </button>

          {message && (
            <p className="auth-message" role="status">
              {message}
            </p>
          )}
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to website
        </Link>
      </section>

      <aside className="auth-side">
        <div>
          <span className="auth-side-label">LISHA AGRIVITA</span>
          <h2>Your farming journey starts here.</h2>
          <p>
            Connect with quality farm supplies and practical
            agricultural support.
          </p>
        </div>
      </aside>
    </main>
  )
}
