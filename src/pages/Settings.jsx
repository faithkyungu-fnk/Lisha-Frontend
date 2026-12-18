import './Settings.css'

export default function Settings({ theme, toggleTheme }) {
  const isDark = theme === 'dark'

  return (
    <main className="settings-page">
      <div className="settings-container">
        <header className="settings-heading">
          <span>YOUR PREFERENCES</span>
          <h1>Settings</h1>
          <p>Adjust how the Lisha Agrovet website looks on this device.</p>
        </header>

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
              <p>{isDark ? 'Dark appearance is enabled.' : 'Use a darker appearance in low-light environments.'}</p>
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
          <p className="settings-footnote">Your preference is saved automatically on this device.</p>
        </section>
      </div>
    </main>
  )
}
