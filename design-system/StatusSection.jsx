import Notice from '../src/components/ui/Notice'
import StatusBadge from '../src/components/ui/StatusBadge'
import { STATUSES } from '../src/components/ui/statuses'
import Section from './Section'
import Themes from './Themes'

// Several stored values can share the same words. Show each pair of words once.
const EXAMPLES = Object.keys(STATUSES).filter(
  (status, index, all) =>
    all.findIndex((other) => STATUSES[other][0] === STATUSES[status][0]) === index
)

export default function StatusSection() {
  return (
    <Section
      title="Badges and notices"
      note="A badge is a small ear tag on its side. Every status the backend stores has its words and its tone in statuses.js, and nowhere else. A notice says what happened, then what to do."
    >
      <Themes>
        <div className="spec-tones">
          {EXAMPLES.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
        <div className="spec-stack">
          <Notice tone="success">
            Added 1 bag of Dairy Meal. <a href="#badges-and-notices">See your cart</a>
          </Notice>
          <Notice tone="info">Check your phone and enter your M-PESA PIN.</Notice>
          <Notice tone="warning">Only 3 bags left at the shop.</Notice>
          <Notice tone="danger">
            The payment did not go through. Try again, or pay at the shop.
          </Notice>
        </div>
      </Themes>
    </Section>
  )
}
