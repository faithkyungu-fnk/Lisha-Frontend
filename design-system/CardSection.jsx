import Button from '../src/components/ui/Button'
import SackCard from '../src/components/ui/SackCard'
import StatusBadge from '../src/components/ui/StatusBadge'
import Steps from '../src/components/ui/Steps'
import TickList from '../src/components/ui/TickList'
import Section from './Section'
import Themes from './Themes'

const STEPS = [
  { title: 'Tell us what you see', text: 'Which animal or crop it is, and what has changed.' },
  { title: 'Agree a time with us', text: 'We talk about the day, and what the visit will cost.' },
  { title: 'We come to the farm', text: 'We look at the problem and suggest practical next steps.' },
]

export default function CardSection() {
  return (
    <Section
      title="Cards and lists"
      note="A printed sack is a big link to one part of the shop. The paint is the same in light and dark. A plain card holds an order or a booking."
    >
      <div className="spec-sacks">
        <SackCard title="Crops" paint="maize" art="/brand/maize.svg" to="/shop" linkText="See crops">
          Seeds, plant food and crop protection.
        </SackCard>
        <SackCard title="Animal health" paint="tomato" art="/brand/bottle.svg" to="/shop" linkText="See animal health">
          Medicines, vitamins and minerals.
        </SackCard>
        <SackCard title="Farm visits" paint="orange" art="/brand/vet-and-cow.svg" to="/services" linkText="Ask for a visit">
          Help for a sick animal or a crop problem.
        </SackCard>
        <SackCard title="Pests" paint="leaf" art="/brand/spray.svg" to="/shop" linkText="See crop protection">
          Sprays and the tools to use them.
        </SackCard>
      </div>

      <Themes>
        <article className="ds-card">
          <div className="ds-card-top">
            <h4 className="ds-h3">Farm visit</h4>
            <StatusBadge status="CONFIRMED" />
          </div>
          <p>Dairy cow, not eating.</p>
          <div className="ds-button-row">
            <Button look="outline">See the booking</Button>
          </div>
        </article>
        <TickList items={['Choosing seed', 'Nursery preparation', 'Transplanting']} />
      </Themes>

      <h3 className="ds-h3">Steps</h3>
      <Steps steps={STEPS} />
    </Section>
  )
}
