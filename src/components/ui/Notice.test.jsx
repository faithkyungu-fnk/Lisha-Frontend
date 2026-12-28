import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Notice from './Notice'
import ShelfMessage from './ShelfMessage'
import StatusBadge from './StatusBadge'

describe('messages', () => {
  it('reads a problem out at once', () => {
    render(<Notice tone="danger">Payment failed</Notice>)
    expect(screen.getByRole('alert')).toHaveTextContent('Payment failed')
  })

  it('does not interrupt for an empty shelf', () => {
    render(<ShelfMessage title="Your cart is empty">Add something.</ShelfMessage>)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('StatusBadge', () => {
  it.each([
    ['READY_FOR_COLLECTION', 'Ready to collect'],
    ['SOMETHING_NEW', 'SOMETHING_NEW'],
  ])('shows %s as "%s"', (status, words) => {
    render(<StatusBadge status={status} />)
    expect(screen.getByText(words)).toBeInTheDocument()
  })
})
