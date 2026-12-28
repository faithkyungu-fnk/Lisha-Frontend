import { STATUSES } from './statuses'

// Pass the value the backend stores. People see the words from statuses.js.
// A status that is not in the list shows as it is, so it is easy to spot.
export default function StatusBadge({ status }) {
  const [label, tone] = STATUSES[status] || [status, 'neutral']

  return <span className={`ds-status ds-tone--${tone}`}>{label}</span>
}
