import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Settings.css'

export default function Settings({ theme, toggleTheme }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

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

  return (
    <main className="settings-page">
      <div className="settings-container">
        <header className="settings-heading">
          <span>ACCOUNT PREFERENCES</span>
          <h1>Settings</h1>
          <p>Manage your Lisha Agrovet account and application preferences.</p>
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
              <strong>{user?.full_name || 'Lisha Agrovet user'}</strong>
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

          <div className="settings-logout-row">
            <div>
              <strong>Sign out of Lisha Agrovet</strong>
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
