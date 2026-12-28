import { useEffect, useState } from 'react'
import Logo from '../src/components/ui/Logo'
import ThemeSwitch from '../src/components/ui/ThemeSwitch'
import ColourSection from './ColourSection'
import LogoSection from './LogoSection'
import ThemeSection from './ThemeSection'
import TypeSection from './TypeSection'

export default function Spec() {
  const [theme, setTheme] = useState('light')
  const isDark = theme === 'dark'
  const changeTheme = () => setTheme(isDark ? 'light' : 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <>
      <header className="spec-header">
        <div className="spec-container">
          <Logo on="green" height={56} />
          <ThemeSwitch dark={isDark} onChange={changeTheme} />
        </div>
      </header>

      <main>
        <div className="spec-hero">
          <div className="spec-container">
            <h1 className="ds-display">
              Grow. Protect. <span>Thrive.</span>
            </h1>
            <img src="/brand/cow.svg" alt="" width="416" height="397" />
          </div>
        </div>
        <div className="spec-container">
          <ColourSection />
          <TypeSection />
          <LogoSection />
          <ThemeSection dark={isDark} onChange={changeTheme} />
        </div>
      </main>
    </>
  )
}
