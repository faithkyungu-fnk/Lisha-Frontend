import Section from './Section'

const FILES = '/design-system/logo'

// [file, colour behind it, name, when to use it]
const GROUPS = {
  'Main logo': [
    ['/brand/logo-on-white.svg', 'white', 'On white', 'White pages, letterheads'],
    ['/brand/logo-on-green.svg', 'green', 'On green', 'Site header and footer, aprons'],
    ['/brand/logo-on-orange.svg', 'orange', 'On orange', 'Leaf and Agrovet turn white'],
  ],
  'One colour': [
    [`${FILES}/lisha-agrovet-one-colour-green.svg`, 'white', 'Green', 'Stamps, one-colour print'],
    [`${FILES}/lisha-agrovet-one-colour-white.svg`, 'green', 'White', 'Embroidery, dark backgrounds'],
    [`${FILES}/lisha-agrovet-one-colour-black.svg`, 'white', 'Black', 'Receipts'],
  ],
  Square: [
    [`${FILES}/square-green.svg`, 'none', 'Green', 'WhatsApp and social pictures'],
    [`${FILES}/square-white.svg`, 'none', 'White', 'Social, on dark pages'],
    [`${FILES}/square-orange.svg`, 'none', 'Orange', 'Social, offers'],
  ],
  Small: [
    [`${FILES}/square-small-lisha.svg`, 'none', 'App icon', 'Phone home screen. Lisha only, so it stays readable'],
    ['/brand/tab-icon.svg', 'none', 'Browser tab', 'The tab only, nowhere else'],
  ],
  'Full logo': [
    [`${FILES}/lisha-agrovet-full.svg`, 'white', 'With the vet and cow', 'Posters and signs, on white, never small'],
  ],
}

export default function LogoSection() {
  return (
    <Section
      title="Logo"
      note="Pick the version made for the colour behind it. The logo colours never change with light or dark mode. Do not recolour it, stretch it or put it on a photo."
    >
      {Object.entries(GROUPS).map(([group, logos]) => (
        <div key={group}>
          <h3 className="spec-label">{group}</h3>
          <ul className="spec-logos">
            {logos.map(([file, behind, name, use]) => (
              <li key={file}>
                <div className={`spec-logo spec-logo--${behind}`}>
                  <img src={file} alt={`${group}, ${name}`} />
                </div>
                <strong>{name}</strong>
                <small>{use}</small>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  )
}
