import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { requestPasswordReset } from '../services/authService'
import './Settings.css'

export default function Settings({ theme, toggleTheme }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')
  const [resetSending, setResetSending] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
  const [resetError, setResetError] = useState('')

  const isDark = theme === 'dark'

  async function handleLogout() {
    if (loggingOut) return

    setLoggingOut(true)
    setError('')

    try {
      await logout()
      navigate('/', { replace: true })
    } catch (logoutError) {
      setError(logoutError.message || 'Could not log out. Please try again.')
      setLoggingOut(false)
    }
  }

  async function handleSendPasswordReset() {
    if (resetSending) return

    if (!user?.email) {
      navigate('/forgot-password')
      return
    }

    setResetSending(true)
    setResetMessage('')
    setResetError('')

    try {
      await requestPasswordReset(user.email)
      setResetMessage(
        `If an account exists for ${user.email}, a password reset link has been sent.`
      )
    } catch (requestError) {
      setResetError(
        requestError?.status === 404
          ? 'Password reset is not yet available on the backend server. Please deploy /api/auth/forgot-password in Lisha-Backend.'
          : requestError?.message ||
            'Could not send the password reset link right now.'
      )
    } finally {
      setResetSending(false)
    }
  }

  return (
    <main className="settings-page">
      <div className="settings-container">
        <header className="settings-heading">
          <span>ACCOUNT PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your Lisha Agrovita Agrovet account and application preferences.</p>
        </header>

        <section className="settings-panel">
          <div className="settings-panel-heading">
            <span className="settings-icon" aria-hidden="true">◉</span>
            <div>
              <h2>Account information</h2>
              <p>Your signed-in account details.</p>
            </div>
          </div>

          <div className="settings-account">
            <div className="settings-account-avatar">
              {(user?.full_name || user?.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="settings-account-details">
              <strong>{user?.full_name || 'Lisha Agrovita Agrovet user'}</strong>
              <span>{user?.email || user?.phone || 'Account contact not available'}</span>
              <span className="settings-role">
                {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'User'} account
              </span>
            </div>
          </div>
        </section>

        <section className="settings-panel" aria-labelledby="appearance-title">
          <div className="settings-panel-heading">
            <span className="settings-icon" aria-hidden="true">◐</span>
            <div>
              <h2 id="appearance-title">Appearance</h2>
              <p>Choose the theme that is most comfortable to use.</p>
            </div>
          </div>

          <div className="theme-choice-row">
            <div>
              <strong>Dark mode</strong>
              <p>
                {isDark
                  ? 'Dark appearance is enabled.'
                  : 'Use a darker appearance in low-light environments.'}
              </p>
            </div>
            <button
              type="button"
              className={`theme-switch${isDark ? ' is-active' : ''}`}
              role="switch"
              aria-checked={isDark}
              aria-label="Enable dark mode"
              onClick={toggleTheme}
            >
              <span />
            </button>
          </div>
          <p className="settings-footnote">
            Your preference is saved automatically on this device.
          </p>
        </section>

        <section className="settings-panel settings-security-panel">
          <div className="settings-panel-heading">
            <span className="settings-icon" aria-hidden="true">⛨</span>
            <div>
              <h2>Security and session</h2>
              <p>End your current session safely when using a shared device.</p>
            </div>
          </div>

          <div className="settings-logout-row" style={{ marginBottom: '18px', paddingBottom: '18px', borderBottom: '1px solid var(--ds-line)' }}>
            <div>
              <strong>Password reset</strong>
              <p>
                {user?.email
                  ? `Send a single-use password reset link to ${user.email}.`
                  : 'Request a password reset link using your account email.'}
              </p>
            </div>
            {user?.email ? (
              <button
                type="button"
                className="settings-logout-button"
                style={{ background: 'var(--ds-action)', borderColor: 'var(--ds-action)', color: 'var(--ds-on-action)' }}
                onClick={handleSendPasswordReset}
                disabled={resetSending}
              >
                {resetSending ? 'Sending...' : 'Send reset link'}
              </button>
            ) : (
              <Link
                to="/forgot-password"
                className="settings-logout-button"
                style={{ background: 'var(--ds-action)', borderColor: 'var(--ds-action)', color: 'var(--ds-on-action)', textDecoration: 'none' }}
              >
                Reset password
              </Link>
            )}
          </div>

          {resetMessage && <p className="settings-footnote" role="status" style={{ color: 'var(--ds-success-text)', fontWeight: 600 }}>{resetMessage}</p>}
          {resetError && <p className="settings-error" role="alert">{resetError}</p>}

          <div className="settings-logout-row">
            <div>
              <strong>Sign out of Lisha Agrovita Agrovet</strong>
              <p>You will need to sign in again to access your account.</p>
            </div>
            <button
              type="button"
              className="settings-logout-button"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>

          {error && <p className="settings-error" role="alert">{error}</p>}
        </section>
      </div>
    </main>
  )
}
