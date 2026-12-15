import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../context/CartContext'
import Cart from './Cart'

const CART_STORAGE_KEY = 'lisha-cart-v2'

const savedItem = {
  variantId: 1,
  productId: 1,
  quantity: 2,
  priceCents: 65000,
  currency: 'KES',
  name: 'Hybrid Maize Seeds',
  image: '/images/products/product-1.webp',
  category: 'Seeds',
  packSize: '2',
  unit: 'kg packet',
}

function renderCart(items = []) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))

  return render(
    <MemoryRouter>
      <CartProvider>
        <Cart />
      </CartProvider>
    </MemoryRouter>
  )
}

function getOrderSummary() {
  return screen.getByRole('complementary', {
    name: 'Order summary',
  })
}

describe('Cart page', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows the empty cart state', () => {
    renderCart()

    expect(
      screen.getByRole('heading', { name: 'Your cart is empty' })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: 'Explore products' })
    ).toHaveAttribute('href', '/shop')

    expect(screen.getByText('0 items in your cart')).toBeInTheDocument()
  })

  it('displays saved cart items and their details', () => {
    renderCart([savedItem])

    expect(
      screen.getByRole('heading', { name: 'Hybrid Maize Seeds' })
    ).toBeInTheDocument()

    expect(screen.getByText('Seeds')).toBeInTheDocument()

    expect(
      screen.getByText(/Ksh\s*650\.00\s*\/\s*2 kg packet/)
    ).toBeInTheDocument()

    expect(
      screen.getByText('2', { selector: '.cart-quantity strong' })
    ).toBeInTheDocument()
  })

  it('calculates and displays the item subtotal and estimated total', () => {
    renderCart([savedItem])

    const summary = getOrderSummary()

    expect(within(summary).getByText('2')).toBeInTheDocument()

    expect(
      within(summary).getAllByText(/Ksh\s*1,300\.00/)
    ).toHaveLength(2)

    expect(
      screen.getByText(/Ksh\s*1,300\.00/, {
        selector: '.cart-item-subtotal',
      })
    ).toBeInTheDocument()

    expect(
      screen.getByText(/estimated cart total/i)
    ).toBeInTheDocument()
  })

  it('increases item quantity and updates the totals', async () => {
    const user = userEvent.setup()
    renderCart([savedItem])

    await user.click(
      screen.getByRole('button', {
        name: 'Increase Hybrid Maize Seeds quantity',
      })
    )

    expect(
      screen.getByText('3', { selector: '.cart-quantity strong' })
    ).toBeInTheDocument()

    const summary = getOrderSummary()

    expect(
      within(summary).getAllByText(/Ksh\s*1,950\.00/)
    ).toHaveLength(2)

    expect(
      screen.getByText(/Ksh\s*1,950\.00/, {
        selector: '.cart-item-subtotal',
      })
    ).toBeInTheDocument()

    expect(screen.getByText('3 items in your cart')).toBeInTheDocument()
  })

  it('decreases item quantity and updates the totals', async () => {
    const user = userEvent.setup()
    renderCart([savedItem])

    await user.click(
      screen.getByRole('button', {
        name: 'Decrease Hybrid Maize Seeds quantity',
      })
    )

    expect(
      screen.getByText('1', { selector: '.cart-quantity strong' })
    ).toBeInTheDocument()

    const summary = getOrderSummary()

    expect(
      within(summary).getAllByText(/Ksh\s*650\.00/)
    ).toHaveLength(2)

    expect(
      screen.getByText(/Ksh\s*650\.00/, {
        selector: '.cart-item-subtotal',
      })
    ).toBeInTheDocument()

    expect(screen.getByText('1 item in your cart')).toBeInTheDocument()
  })

  it('does not allow quantity to decrease below one', () => {
    renderCart([{ ...savedItem, quantity: 1 }])

    expect(
      screen.getByRole('button', {
        name: 'Decrease Hybrid Maize Seeds quantity',
      })
    ).toBeDisabled()

    expect(
      screen.getByText('1', { selector: '.cart-quantity strong' })
    ).toBeInTheDocument()

    expect(screen.getByText('1 item in your cart')).toBeInTheDocument()
  })

  it('removes an individual item', async () => {
    const user = userEvent.setup()
    renderCart([savedItem])

    await user.click(screen.getByRole('button', { name: 'Remove' }))

    expect(
      screen.getByRole('heading', { name: 'Your cart is empty' })
    ).toBeInTheDocument()
  })

  it('clears all cart items', async () => {
    const user = userEvent.setup()
    renderCart([savedItem])

    await user.click(screen.getByRole('button', { name: 'Clear cart' }))

    expect(
      screen.getByRole('heading', { name: 'Your cart is empty' })
    ).toBeInTheDocument()
  })

  it('keeps checkout disabled until ordering is implemented', () => {
    renderCart([savedItem])

    expect(
      screen.getByRole('button', { name: 'Checkout coming soon' })
    ).toBeDisabled()
  })

  it('provides a continue shopping link', () => {
    renderCart([savedItem])

    expect(
      screen.getByRole('link', { name: 'Continue shopping' })
    ).toHaveAttribute('href', '/shop')
  })
  it('calculates the combined total for multiple variants', () => {
    const secondItem = {
      ...savedItem,
      variantId: 2,
      productId: 2,
      quantity: 3,
      priceCents: 25000,
      name: 'Vegetable Seeds',
      packSize: '500',
      unit: 'g packet',
    }

    renderCart([savedItem, secondItem])

    const summary = getOrderSummary()

    expect(within(summary).getByText('5')).toBeInTheDocument()

    expect(
      within(summary).getAllByText(/Ksh\s*2,050\.00/)
    ).toHaveLength(2)

    expect(screen.getByText('5 items in your cart')).toBeInTheDocument()
  })
})
