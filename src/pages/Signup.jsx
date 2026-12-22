import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Signup() {
  const { register } = useAuth()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })

  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setMessage('')
    setIsSuccess(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setIsSuccess(false)

    if (form.password.length < 12) {
      setMessage('Your password must contain at least 12 characters.')
      return
    }

    if (form.password.length > 128) {
      setMessage('Your password cannot exceed 128 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setMessage('Your passwords do not match. Please check them.')
      return
    }

    setIsSubmitting(true)

    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      })

      setIsSuccess(true)
      setMessage('Your account was created successfully. You can now sign in.')
      setForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
      })
    } catch (error) {
      setMessage(error.message || 'Registration failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card signup-card">
        <div className="auth-brand">
          <img src="/lisha-logo.png" alt="Lisha Agrovita Agrovet" />
          <span>Nourish. Grow. Thrive.</span>
        </div>

        <div className="auth-heading">
          <span className="auth-eyebrow">JOIN OUR COMMUNITY</span>
          <h1>Create your account.</h1>
          <p>
            Join Lisha Agrovita Agrovet and make managing your farming needs easier.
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
            maxLength={150}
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
            maxLength={254}
            required
          />

          <label htmlFor="signup-phone">Phone number</label>
          <input
            id="signup-phone"
            name="phone"
            type="tel"
            placeholder="e.g. 0712345678 or +254712345678"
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
            placeholder="At least 12 characters"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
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
            minLength={12}
            maxLength={128}
            required
          />

          <button
            type="submit"
            className="auth-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>

          {message && (
            <p
              className="auth-message"
              role={isSuccess ? 'status' : 'alert'}
            >
              {message}
            </p>
          )}

          {isSuccess && (
            <p className="auth-switch">
              <Link to="/login">Continue to sign in</Link>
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
        <img
          className="auth-side-image"
          src="/images/services/crop-management.jpg"
          alt="A smiling farmer checking leafy crops on her farm"
        />
        <div className="auth-side-content">
          <span className="auth-side-label">LISHA AGROVITA AGROVET</span>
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
