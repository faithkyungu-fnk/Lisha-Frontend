import Section from './Section'

// [file, where it goes]
const DRAWINGS = [
  ['cow', 'Top banner, and when something goes wrong. She blinks'],
  ['vet-and-cow', 'Farm visits and vet bookings'],
  ['basket', 'Empty cart. A big file, so never at the top of a page'],
  ['maize', 'Seeds and crops'],
  ['spray', 'Crop protection'],
  ['bottle', 'Animal health'],
]

export default function DrawingSection() {
  return (
    <Section
      title="Drawings"
      note="Taken from the logo, line for line. One in each view, standing on a shelf or a sack, never floating. Always on white or on paint: the black lines vanish on a dark page."
    >
      <ul className="spec-logos">
        {DRAWINGS.map(([name, use]) => (
          <li key={name}>
            <div className="ds-stand">
              <img src={`/brand/${name}.svg`} alt="" loading="lazy" />
            </div>
            <div className="ds-plank" />
            <strong>{name}.svg</strong>
            <small>{use}</small>
          </li>
        ))}
      </ul>
    </Section>
  )
}
