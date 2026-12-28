import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

// Uses the browser's own <dialog>. It keeps the keyboard inside, closes with
// Escape, and gives focus back to the button that opened it.
// actions: the buttons at the bottom.
export default function Dialog({ open, title, onClose, actions, children }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current

    if (open && !dialog.open) {
      dialog.showModal()
      // Ready to type, when there is something to fill in.
      dialog.querySelector('input')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  // The body fills the dialog, so a press on the dialog itself is a press
  // on the dark area around it.
  function closeFromOutside(event) {
    if (event.target === dialogRef.current) dialogRef.current.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className="ds-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={closeFromOutside}
    >
      <div className="ds-tape" />
      <div className="ds-dialog-body">
        <div className="ds-dialog-top">
          <h2 className="ds-h3" id={titleId}>
            {title}
          </h2>
          <button
            type="button"
            className="ds-icon-button"
            aria-label="Close"
            onClick={() => dialogRef.current.close()}
          >
            <X size={26} aria-hidden="true" />
          </button>
        </div>
        {children}
        {actions && <div className="ds-button-row">{actions}</div>}
      </div>
    </dialog>
  )
}
