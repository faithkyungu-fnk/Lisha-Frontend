import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import Field from './Field'
import QuantityStepper from './QuantityStepper'

describe('Field', () => {
  it('reads the hint with the box', () => {
    render(<Field label="M-PESA number" hint="The phone that will pay." />)
    const box = screen.getByLabelText('M-PESA number')
    expect(box).toHaveAccessibleDescription('The phone that will pay.')
    expect(box).toBeValid()
  })

  it('reads the error in place of the hint', () => {
    render(<Field label="Phone" hint="Your number." error="Enter 10 digits." />)
    const box = screen.getByLabelText('Phone')
    expect(box).toHaveAccessibleDescription('Enter 10 digits.')
    expect(box).toBeInvalid()
  })
})

describe('QuantityStepper', () => {
  it('stops at the lowest and highest amounts', async () => {
    function Example() {
      const [value, setValue] = useState(1)
      return <QuantityStepper value={value} onChange={setValue} max={2} />
    }
    render(<Example />)
    const less = screen.getByRole('button', { name: 'Decrease quantity' })
    const more = screen.getByRole('button', { name: 'Increase quantity' })
    expect(less).toBeDisabled()
    await userEvent.click(more)
    expect(screen.getByRole('status')).toHaveTextContent('2')
    expect(more).toBeDisabled()
  })
})
