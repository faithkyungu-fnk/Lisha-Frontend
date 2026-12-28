import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'

const ICONS = {
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  info: Info,
}

// tone: success, warning, danger or info.
// Danger is read out at once; the others wait their turn.
export default function Notice({ tone = 'info', children }) {
  const Icon = ICONS[tone]

  return (
    <div
      className={`ds-notice ds-tone--${tone}`}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <Icon size={22} aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}
