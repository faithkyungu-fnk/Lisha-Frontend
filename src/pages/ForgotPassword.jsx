import { useState } from 'react'
import { Link } from 'react-router-dom'
import { requestPasswordReset } from '../services/authService'
import './Auth.css'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      await requestPasswordReset(trimmedEmail)
      // Always display the same message to prevent account enumeration.
      setSubmitted(true)
    } catch (requestError) {
      if (requestError?.status === 429) {
        setError('Too many reset requests. Please wait a few minutes and try again.')
      } else if (requestError?.status === 404) {
        setError(
          'Password reset is not yet available on the backend server. Please deploy the /api/auth/forgot-password endpoint in Lisha-Backend.'
        )
      } else {
        setError(
          requestError?.message ||
            'Could not send the reset request right now. Please try again.'
        )
      }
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
          <span className="auth-eyebrow">ACCOUNT RECOVERY</span>
          <h1>Forgot your password?</h1>
          <p>
            Enter your account email address and we will send you a secure,
            single-use link to reset your password.
          </p>
        </div>

        {submitted ? (
          <div className="auth-message" role="status">
            If an account exists for <strong>{email.trim()}</strong>, we have
            sent a password reset link to that email address. Please check your
            inbox and spam folder.
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="forgot-email">Email address</label>
            <input
              id="forgot-email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setError('')
              }}
              autoComplete="email"
              required
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending reset link...' : 'Send Reset Link'}
            </button>

            {error && (
              <p className="auth-message" role="alert">
                {error}
              </p>
            )}
          </form>
        )}

        <p className="auth-switch">
          Remembered your password? <Link to="/login">Back to Sign In</Link>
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
          <h2>Nourish. Grow. Thrive.</h2>
          <p>
            Quality agricultural products, professional expertise and practical
            support for your farming journey.
          </p>
        </div>
      </aside>
    </main>
  )
}
