import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../services/authService'
import './Auth.css'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = (searchParams.get('token') || '').trim()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (isSubmitting) return

    if (!token) {
      setError('This reset link is missing a valid security token.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      await resetPassword({ token, password })
      setSuccess(true)
    } catch (requestError) {
      setError(
        requestError?.message ||
          'This reset link is invalid, expired, or has already been used.'
      )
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
          <span className="auth-eyebrow">NEW PASSWORD</span>
          <h1>Reset your password.</h1>
          <p>Choose a strong new password for your Lisha Agrovita Agrovet account.</p>
        </div>

        {!token ? (
          <div className="auth-message" role="alert">
            This password reset link is incomplete or invalid. Please{' '}
            <Link to="/forgot-password">request a new reset link</Link>.
          </div>
        ) : success ? (
          <div className="auth-message" role="status">
            Your password has been updated successfully. You can now{' '}
            <Link to="/login">sign in with your new password</Link>.
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="reset-password">New password</label>
            <input
              id="reset-password"
              name="password"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
              autoComplete="new-password"
              minLength={8}
              required
            />

            <label htmlFor="reset-password-confirm">Confirm new password</label>
            <input
              id="reset-password-confirm"
              name="confirmPassword"
              type="password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                setError('')
              }}
              autoComplete="new-password"
              minLength={8}
              required
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Updating password...' : 'Update Password'}
            </button>

            {error && (
              <p className="auth-message" role="alert">
                {error}
              </p>
            )}
          </form>
        )}

        <p className="auth-switch">
          Need another link? <Link to="/forgot-password">Request password reset</Link>
        </p>

        <Link to="/login" className="auth-back">
          ← Back to Sign In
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
