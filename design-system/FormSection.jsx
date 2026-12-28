import { useState } from 'react'
import Field from '../src/components/ui/Field'
import QuantityStepper from '../src/components/ui/QuantityStepper'
import SearchBox from '../src/components/ui/SearchBox'
import Section from './Section'
import Themes from './Themes'

function ExampleForm() {
  const [quantity, setQuantity] = useState(1)

  return (
    <form className="spec-form" onSubmit={(event) => event.preventDefault()}>
      <Field label="Your name" autoComplete="off" />
      <Field
        label="M-PESA number"
        hint="The phone that will get the payment request."
        type="tel"
      />
      <Field
        label="Phone number"
        error="Enter all 10 digits, starting with 07 or 01."
        type="tel"
        defaultValue="0704 158"
      />
      <Field label="What is it about?" as="select">
        <option>A product</option>
        <option>An animal that is unwell</option>
        <option>A crop problem</option>
      </Field>
      <Field label="Your message" as="textarea" rows="3" />
      <Field label="Email" disabled defaultValue="Cannot be changed here" />
      <SearchBox label="Search the shop" />
      <div>
        <QuantityStepper value={quantity} onChange={setQuantity} max={5} />
      </div>
    </form>
  )
}

export default function FormSection() {
  return (
    <Section
      title="Form fields"
      note="The label sits above the box and stays there. An error takes the place of the hint and says how to fix it. The last two are search, and how many to buy."
    >
      <Themes>
        <ExampleForm />
      </Themes>
    </Section>
  )
}
