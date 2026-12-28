import { useId } from 'react'
import { CircleAlert } from 'lucide-react'

// A label, a box to fill in and the message under it, joined for screen readers.
// as: "input" (default), "select" or "textarea".
// An error takes the place of the hint, so it should say how to fix it.
export default function Field({
  label,
  hint,
  error,
  as: Control = 'input',
  ...rest
}) {
  const id = useId()
  const messageId = `${id}-message`

  return (
    <div className="ds-field">
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        className="ds-input"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        {...rest}
      />
      {error && (
        <p id={messageId} className="ds-error">
          <CircleAlert size={18} aria-hidden="true" />
          {error}
        </p>
      )}
      {!error && hint && <p id={messageId}>{hint}</p>}
    </div>
  )
}
