import { useEffect, useRef, useState } from 'react'
import Section from './Section'
import Themes from './Themes'

// [name, colour of the words on it]
const BRAND = [
  ['brand-green', 'on-green'],
  ['brand-orange', 'on-orange'],
  ['maize', 'ink'],
  ['leaf', 'ink'],
  ['tomato', 'on-green'],
  ['ink', 'on-green'],
]

const ROLES = {
  Backgrounds: [
    ['ground', 'The page'],
    ['surface', 'Boxes and fields'],
    ['quiet', 'Wide sections, admin'],
    ['sunken', 'Hover, small panels'],
    ['hero', 'Top banner'],
  ],
  'Text and lines': [
    ['text', 'Headings and paragraphs'],
    ['text-muted', 'Hints and small notes'],
    ['link', 'Links'],
    ['line', 'Dividers'],
    ['line-control', 'Edges of fields and buttons'],
  ],
  Actions: [
    ['action', 'Main button'],
    ['action-hover', 'Main button, hover'],
    ['on-action', 'Words on the main button'],
    ['focus', 'Keyboard focus ring'],
  ],
}

const TONES = ['success', 'warning', 'danger', 'info', 'neutral']

// Reads the value from tokens.css, so this page can never be out of date.
function Value({ name }) {
  const element = useRef(null)
  const [value, setValue] = useState('')

  useEffect(() => {
    setValue(getComputedStyle(element.current).getPropertyValue(`--ds-${name}`))
  }, [name])

  return <code ref={element}>{value}</code>
}

function Swatch({ name, use }) {
  return (
    <li>
      <span style={{ background: `var(--ds-${name})` }} />
      <div>
        <strong>{name}</strong>
        <small>{use}</small>
      </div>
      <Value name={name} />
    </li>
  )
}

export default function ColourSection() {
  return (
    <Section
      title="Colour"
      note="Six brand colours from the logo, the same in light and dark. Everything else is named by its job and changes with the theme. Orange, maize and leaf are never text on white: they are too pale to read."
    >
      <ul className="spec-paints">
        {BRAND.map(([name, words]) => (
          <li
            key={name}
            style={{
              background: `var(--ds-${name})`,
              color: `var(--ds-${words})`,
            }}
          >
            <span className="ds-h3">{name}</span>
            <Value name={name} />
          </li>
        ))}
      </ul>
      <Themes>
        {Object.entries(ROLES).map(([group, roles]) => (
          <div key={group}>
            <h4 className="spec-label">{group}</h4>
            <ul className="spec-roles">
              {roles.map(([name, use]) => (
                <Swatch key={name} name={name} use={use} />
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h4 className="spec-label">Status</h4>
          <div className="spec-tones">
            {TONES.map((tone) => (
              <span
                key={tone}
                style={{
                  background: `var(--ds-${tone}-bg)`,
                  color: `var(--ds-${tone}-text)`,
                }}
              >
                {tone}
              </span>
            ))}
          </div>
        </div>
      </Themes>
    </Section>
  )
}
