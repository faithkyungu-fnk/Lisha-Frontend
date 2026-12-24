import { Moon, Sun } from 'lucide-react'
import { revealTheme } from './revealTheme'

// The moon sets as the sun comes up, and the other way round.
export default function ThemeSwitch({ dark, onChange }) {
  return (
    <button
      type="button"
      className={`ds-theme-switch ${dark ? 'is-dark' : ''}`}
      aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      onClick={(event) => revealTheme(onChange, event.currentTarget)}
    >
      <Moon className="ds-moon" size={24} aria-hidden="true" />
      <Sun className="ds-sun" size={24} aria-hidden="true" />
    </button>
  )
}
