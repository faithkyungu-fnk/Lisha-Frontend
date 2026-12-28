import Button from '../src/components/ui/Button'
import EarTag from '../src/components/ui/EarTag'
import Section from './Section'

// [example, name, what it is for]
const OBJECTS = [
  [
    <EarTag key="tag">KES 650</EarTag>,
    'The ear tag',
    'Tells you something: a price, a status, a step number, what is chosen.',
  ],
  [
    <Button key="sack">Add to cart</Button>,
    'The sewn sack',
    'Something to press or open: a button, a dialog, a card. The seam runs while the page is working.',
  ],
  [
    <div key="shelf" className="spec-plank ds-plank" />,
    'The shelf',
    'Holds things: products, and the drawings on empty and error pages.',
  ],
]

export default function IdeaSection() {
  return (
    <Section
      title="Three things from the shop"
      note="Every part is made from one of these. Each has one job, so nothing is there only to decorate."
    >
      <ul className="spec-idea">
        {OBJECTS.map(([example, name, use]) => (
          <li key={name}>
            <div>{example}</div>
            <h3 className="ds-h3">{name}</h3>
            <p>{use}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
