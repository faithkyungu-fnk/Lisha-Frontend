import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import Button from './Button'

describe('Button', () => {
  it('does not send a form by accident', () => {
    render(<Button>Add to cart</Button>)
    expect(screen.getByRole('button', { name: 'Add to cart' })).toHaveAttribute(
      'type',
      'button'
    )
  })

  it('cannot be pressed twice while busy', () => {
    render(<Button busy>Sending</Button>)
    expect(screen.getByRole('button', { name: 'Sending' })).toBeDisabled()
  })

  it.each([
    [{ to: '/shop' }, '/shop'],
    [{ href: 'tel:+254704158848' }, 'tel:+254704158848'],
  ])('is a link when it goes somewhere: %o', (props, address) => {
    render(
      <MemoryRouter>
        <Button {...props}>Go</Button>
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: 'Go' })).toHaveAttribute('href', address)
  })
})
