import { useEffect, useState } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Logo from '../src/components/ui/Logo'
import ThemeSwitch from '../src/components/ui/ThemeSwitch'
import ButtonSection from './ButtonSection'
import CardSection from './CardSection'
import ColourSection from './ColourSection'
import DialogSection from './DialogSection'
import DrawingSection from './DrawingSection'
import FormSection from './FormSection'
import IdeaSection from './IdeaSection'
import LogoSection from './LogoSection'
import MenuSection from './MenuSection'
import ProductSection from './ProductSection'
import StateSection from './StateSection'
import StatusSection from './StatusSection'
import TableSection from './TableSection'
import ThemeSection from './ThemeSection'
import TypeSection from './TypeSection'

// [where it is on the page, words]
const CONTENTS = [
  ['colour', 'Colour'],
  ['type', 'Type'],
  ['logo', 'Logo'],
  ['theme-switch', 'Theme switch'],
  ['three-things-from-the-shop', 'The idea'],
  ['buttons', 'Buttons'],
  ['form-fields', 'Form fields'],
  ['products-search-and-categories', 'Products'],
  ['cards-and-lists', 'Cards'],
  ['badges-and-notices', 'Badges'],
  ['menu', 'Menu'],
  ['dialog', 'Dialog'],
  ['empty-loading-and-error', 'States'],
  ['drawings', 'Drawings'],
  ['table', 'Table'],
]

export default function Spec() {
  const [theme, setTheme] = useState('light')
  const isDark = theme === 'dark'
  const changeTheme = () => setTheme(isDark ? 'light' : 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    // The router lives in memory, so pressing a link here never leaves the guide.
    <MemoryRouter>
      <header className="spec-header">
        <div className="spec-container">
          <div className="ds-bar">
            <Logo on="orange" height={40} />
            <ThemeSwitch dark={isDark} onChange={changeTheme} />
          </div>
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
          <nav className="spec-contents" aria-label="On this page">
            {CONTENTS.map(([id, words]) => (
              <a key={id} className="ds-link" href={`#${id}`}>
                {words}
              </a>
            ))}
          </nav>
          <ColourSection />
          <TypeSection />
          <LogoSection />
          <ThemeSection dark={isDark} onChange={changeTheme} />
          <IdeaSection />
          <ButtonSection />
          <FormSection />
          <ProductSection />
          <CardSection />
          <StatusSection />
          <MenuSection />
          <DialogSection />
          <StateSection />
          <DrawingSection />
          <TableSection />
        </div>
      </main>
    </MemoryRouter>
  )
}
