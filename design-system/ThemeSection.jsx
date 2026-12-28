import ThemeSwitch from '../src/components/ui/ThemeSwitch'
import Section from './Section'

export default function ThemeSection({ dark, onChange }) {
  return (
    <Section
      title="Theme switch"
      note="Press it. The moon sets, the sun comes up, and the new theme ripples across the page like water. Phones set to reduce motion change at once, and so do older browsers."
    >
      <div className="spec-switch">
        <ThemeSwitch dark={dark} onChange={onChange} />
      </div>
    </Section>
  )
}
