import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import ProductCard from './ProductCard'
import { formatPrice } from './formatPrice'
import { formatProductSize, formatSize } from './formatSize'

const small = { id: 1, packSize: '10', unit: 'kg', priceCents: 65000, inStock: true }
const large = { id: 2, packSize: '70', unit: 'kg', priceCents: 380000, inStock: true }
const mash = { id: 72, name: 'Grower mash', brand: '', image: '/mash.webp', variants: [small, large] }

function show(changes, onAdd) {
  return render(
    <MemoryRouter>
      <ProductCard product={{ ...mash, ...changes }} askLink="/ask" onAdd={onAdd} />
    </MemoryRouter>
  )
}

describe('ProductCard', () => {
  it('changes the price with the size, and adds the chosen size', async () => {
    const onAdd = vi.fn()
    show({}, onAdd)
    expect(screen.getByText('KES 650')).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Size of Grower mash'), '70 kg')
    expect(screen.getByText('KES 3,800')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Add to cart/ }))
    expect(onAdd).toHaveBeenCalledWith(mash, large)
  })

  it('starts on a size that is in stock', () => {
    show({ variants: [{ ...small, inStock: false }, large] })
    expect(screen.getByText('KES 3,800')).toBeInTheDocument()
  })

  it('cannot be added when it is out of stock', () => {
    show({ variants: [{ ...small, inStock: false }] })
    expect(screen.getByRole('button', { name: /Out of stock/ })).toBeDisabled()
  })

  it.each([
    ['the shop must be asked first', { askFirst: true }],
    ['there are no sizes', { variants: [] }],
  ])('links to the shop when %s', (_, changes) => {
    show(changes)
    expect(
      screen.getByRole('link', { name: /Ask the shop.*Grower mash/ })
    ).toHaveAttribute('href', '/ask')
  })

  it('says to ask when a size has no price', () => {
    show({ askFirst: true, variants: [{ ...small, priceCents: null }] })
    expect(screen.getByText('Ask for the price')).toBeInTheDocument()
  })

  it('shows a carton when the photo is missing', () => {
    const { container } = show()
    fireEvent.error(container.querySelector('img'))
    expect(screen.getByText('Photo coming')).toBeInTheDocument()
  })
})

describe('formatPrice', () => {
  it('drops empty cents and keeps real ones', () => {
    expect(formatPrice(280000)).toBe('KES 2,800')
    expect(formatPrice(85050)).toBe('KES 850.50')
  })
})

describe('formatSize', () => {
  it.each([
    ['10', 'kg', '10 kg'],
    ['1', 'litre', '1 litre'],
    ['2', 'litre', '2 litres'],
    ['size', '7', 'Size 7'],
    ['1', 'each', ''],
  ])('writes %s and %s as %s', (packSize, unit, words) => {
    expect(formatSize({ packSize, unit })).toBe(words)
  })

  it('hides a size already present in the product name', () => {
    expect(
      formatProductSize('10kg Blue line dog meal', {
        packSize: '10',
        unit: 'kg',
      })
    ).toBe('')
  })

  it('keeps a meaningful size not present in the product name', () => {
    expect(
      formatProductSize('Blue line dog meal', {
        packSize: '10',
        unit: 'kg',
      })
    ).toBe('10 kg')
  })

  it('hides the fallback each unit', () => {
    expect(
      formatProductSize('Blue line dog meal', {
        packSize: '1',
        unit: 'each',
      })
    ).toBe('')
  })
})
