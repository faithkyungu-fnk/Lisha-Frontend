import Section from './Section'
import Themes from './Themes'

// [token, class, font and weight, what it is for, sample]
const SIZES = [
  ['display', 'ds-display', 'Montserrat extra bold', 'Top banner', 'Healthy herds'],
  ['h1', 'ds-h1', 'Montserrat extra bold', 'Page and section headings', 'Book a farm visit'],
  ['h2', 'ds-h2', 'Montserrat semi-bold', 'Smaller headings', 'Practical farm support'],
  ['h3', 'ds-h3', 'Montserrat semi-bold', 'Small titles, product names', 'Choose a pack size'],
  ['lead', 'ds-lead', 'Plex Sans regular', 'First paragraph', 'Quality products with expert knowledge.'],
  ['body', '', 'Plex Sans regular', 'Paragraphs, fields, tables', 'Talk to a vet or an agronomist at the shop.'],
  ['small', 'ds-small', 'Plex Sans regular', 'Hints and notes', 'The phone that will get the payment request.'],
]

// is-hover and is-focus are in spec.css. They hold a state still so we can see it.
export default function TypeSection() {
  return (
    <Section
      title="Type"
      note="Two fonts and seven sizes. Only titles are bold. Montserrat for headings, prices, buttons and labels. IBM Plex Sans for reading. The bigger sizes shrink on a phone by themselves."
    >
      <ul className="spec-sizes">
        {SIZES.map(([token, className, font, use, sample]) => (
          <li key={token}>
            <div>
              <strong>{token}</strong>
              <small>{font}</small>
              <small>{use}</small>
            </div>
            <p className={className}>{sample}</p>
          </li>
        ))}
      </ul>

      <h3 className="ds-h3">Every text state, in both themes</h3>
      <Themes>
        <dl className="spec-states">
          <dt>Heading</dt>
          <dd className="ds-h2">Practical farm support</dd>

          <dt>Paragraph</dt>
          <dd>Talk to a vet or an agronomist, or book a farm visit.</dd>

          <dt>Muted</dt>
          <dd className="ds-muted">50 kg bag</dd>

          <dt>Link, normal</dt>
          <dd><a className="ds-link" href="#top">See all products</a></dd>

          <dt>Link, hover</dt>
          <dd><a className="ds-link is-hover" href="#top">See all products</a></dd>

          <dt>Link, focus</dt>
          <dd><a className="ds-link is-focus" href="#top">See all products</a></dd>

          <dt>Error</dt>
          <dd className="ds-error">Enter all 10 digits.</dd>

          <dt>Disabled</dt>
          <dd className="spec-disabled">Out of stock</dd>
        </dl>
      </Themes>
    </Section>
  )
}
