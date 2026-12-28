import { Phone, Plus } from 'lucide-react'
import Button from '../src/components/ui/Button'
import Section from './Section'
import Themes from './Themes'

export default function ButtonSection() {
  return (
    <Section
      title="Buttons"
      note="A small sack: sewn flat at the top, round at the bottom. One main button in each view. Hover and the seam runs. Press and it squashes."
    >
      <Themes>
        <dl className="spec-states">
          <dt>Main</dt>
          <dd><Button><Plus size={20} aria-hidden="true" />Add to cart</Button></dd>

          <dt>Outline</dt>
          <dd><Button look="outline">Show everything</Button></dd>

          <dt>Danger</dt>
          <dd><Button look="danger">Cancel booking</Button></dd>

          <dt>Focus</dt>
          <dd><Button className="ds-button ds-button--main is-focus">Add to cart</Button></dd>

          <dt>Busy</dt>
          <dd><Button busy>Sending</Button></dd>

          <dt>Disabled</dt>
          <dd><Button disabled>Out of stock</Button></dd>
        </dl>
      </Themes>

      <h3 className="ds-h3">On a painted section</h3>
      <div className="spec-painted">
        <div className="ds-on-orange">
          <Button look="ink" href="tel:+254704158848">
            <Phone size={20} aria-hidden="true" />
            Call the shop
          </Button>
          <Button look="outline">See the training</Button>
        </div>
        <div className="ds-on-green">
          <Button look="yellow">Ask for a visit</Button>
          <Button look="outline">Call the shop</Button>
        </div>
      </div>
    </Section>
  )
}
