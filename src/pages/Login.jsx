
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Auth.css'

export default function Login() {
  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [message, setMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setMessage(
      'Your details are valid. Login will be activated when the backend is connected.'
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <img src="/lisha-logo.png" alt="Lisha Agrivita" />
          <span>Grow • Protect • Thrive</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h1>Good to see you again.</h1>
          <p>Sign in to access your Lisha Agrivita account.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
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

          <button type="submit" className="auth-submit">
            Sign In
          </button>

          {message && (
            <p className="auth-message" role="status">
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
          <span className="auth-side-label">LISHA AGRIVITA</span>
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
