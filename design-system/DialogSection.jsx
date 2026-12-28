import { useState } from 'react'
import Button from '../src/components/ui/Button'
import Dialog from '../src/components/ui/Dialog'
import Section from './Section'
import Themes from './Themes'

function ExampleDialog() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <div>
      <Button look="outline" onClick={() => setOpen(true)}>
        Open a dialog
      </Button>
      <Dialog
        open={open}
        title="Cancel this booking?"
        onClose={close}
        actions={
          <>
            <Button look="danger" onClick={close}>Cancel booking</Button>
            <Button look="outline" onClick={close}>Keep it</Button>
          </>
        }
      >
        <p>You can ask for another visit at any time.</p>
      </Dialog>
    </div>
  )
}

export default function DialogSection() {
  return (
    <Section
      title="Dialog"
      note="A sack with its tape on, for a question that must be answered first. It rises from the bottom on a phone. Escape, the cross and a press outside all close it."
    >
      <Themes>
        <ExampleDialog />
      </Themes>
    </Section>
  )
}
