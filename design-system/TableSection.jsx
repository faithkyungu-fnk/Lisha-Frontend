import StatusBadge from '../src/components/ui/StatusBadge'
import { formatPrice } from '../src/components/ui/formatPrice'
import Section from './Section'
import Themes from './Themes'

const ORDERS = [
  ['Example 1', 'PAID', 280000],
  ['Example 2', 'READY_FOR_COLLECTION', 85000],
  ['Example 3', 'PAYMENT_FAILED', 640050],
]

export default function TableSection() {
  return (
    <Section
      title="Table"
      note="For the staff and admin pages. On a phone each row becomes a small list, so nobody scrolls sideways."
    >
      <Themes>
        <table className="ds-table">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Status</th>
              <th scope="col" className="ds-number">Total</th>
            </tr>
          </thead>
          <tbody>
            {ORDERS.map(([order, status, cents]) => (
              <tr key={order}>
                <td data-label="Order">{order}</td>
                <td data-label="Status"><StatusBadge status={status} /></td>
                <td data-label="Total" className="ds-number">{formatPrice(cents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Themes>
    </Section>
  )
}
