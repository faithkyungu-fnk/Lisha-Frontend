import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  render,
  screen,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'

import Checkout from './Checkout'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/useCart'
import { createCheckout } from '../services/checkoutService'
import {
  getCustomerPaymentStatus,
  initiateCustomerMpesaPayment,
} from '../services/paymentService'
import { ApiError } from '../services/apiClient'

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../context/useCart', () => ({
  useCart: vi.fn(),
}))

vi.mock('../services/checkoutService', () => ({
  createCheckout: vi.fn(),
}))

vi.mock('../services/paymentService', () => ({
  initiateCustomerMpesaPayment: vi.fn(),
  getCustomerPaymentStatus: vi.fn(),
}))

const customer = {
  id: 1,
  full_name: 'Test Customer',
  email: 'customer@example.com',
  phone: '+254712345678',
  role: 'customer',
}

const cartItem = {
  variantId: 10,
  productId: 5,
  quantity: 2,
  priceCents: 85000,
  currency: 'KES',
  name: 'Dairy Meal',
  image: '/images/dairy-meal.webp',
  category: 'Dairy Feed',
  packSize: '50',
  unit: 'kg bag',
}

const order = {
  id: 1,
  order_number: 'LIS-2026-0001',
  status: 'PENDING_PAYMENT',
  currency: 'KES',
  subtotal: '1700.00',
  fulfillment_method: 'PICKUP',
  phone: '+254712345678',
  customer_note: null,
  items: [],
  reservations: [],
  created_at: '2026-12-18T08:00:00Z',
}

const payment = {
  id: 10,
  order_id: 1,
  method: 'MPESA',
  provider: 'MPESA',
  status: 'PENDING',
  amount: '1700.00',
}

const clearCart = vi.fn()

function LocationDisplay() {
  const location = useLocation()

  return (
    <div>
      <span data-testid="pathname">{location.pathname}</span>
      <span data-testid="requested-path">
        {location.state?.from?.pathname || ''}
      </span>
    </div>
  )
}

function renderCheckout({
  user = customer,
  loading = false,
  sessionError = '',
  retrySession = vi.fn(),
  cartItems = [cartItem],
} = {}) {
  useAuth.mockReturnValue({
    user,
    loading,
    sessionError,
    retrySession,
  })

  useCart.mockReturnValue({
    cartItems,
    cartCount: cartItems.reduce(
      (total, item) => total + item.quantity,
      0
    ),
    cartTotalCents: cartItems.reduce(
      (total, item) => total + item.priceCents * item.quantity,
      0
    ),
    clearCart,
  })

  return render(
    <MemoryRouter initialEntries={['/checkout']}>
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<LocationDisplay />} />
        <Route path="/shop" element={<LocationDisplay />} />
        <Route path="/admin" element={<LocationDisplay />} />
        <Route path="/staff" element={<LocationDisplay />} />
        <Route path="/cart" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('Checkout page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    sessionStorage.clear()
    createCheckout.mockResolvedValue(order)
    initiateCustomerMpesaPayment.mockResolvedValue(payment)
  })

  it('shows a loading state while restoring the session', () => {
    renderCheckout({ loading: true, user: null })

    expect(
      screen.getByText('Restoring your session...')
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('heading', { name: 'Complete your order' })
    ).not.toBeInTheDocument()
  })

  it('shows a retryable error instead of redirecting when the session cannot be verified', async () => {
    const user = userEvent.setup()
    const retrySession = vi.fn()

    renderCheckout({
      user: null,
      sessionError: 'Could not connect to the server.',
      retrySession,
    })

    expect(
      screen.getByRole('heading', {
        name: 'Unable to verify your session',
      })
    ).toBeInTheDocument()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not connect to the server.'
    )

    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(retrySession).toHaveBeenCalledOnce()
    expect(screen.queryByTestId('pathname')).not.toBeInTheDocument()
  })

  it('redirects unauthenticated users to login and preserves checkout as the destination', () => {
    renderCheckout({ user: null })

    expect(screen.getByTestId('pathname')).toHaveTextContent('/login')
    expect(screen.getByTestId('requested-path')).toHaveTextContent(
      '/checkout'
    )
  })

  it('redirects administrators away from customer checkout', () => {
    renderCheckout({
      user: { id: 2, role: 'admin' },
    })

    expect(screen.getByTestId('pathname')).toHaveTextContent('/admin')
  })

  it('redirects staff away from customer checkout', () => {
    renderCheckout({
      user: { id: 3, role: 'staff' },
    })

    expect(screen.getByTestId('pathname')).toHaveTextContent('/staff')
  })

  it('redirects customers with an empty cart to the cart page', () => {
    renderCheckout({ cartItems: [] })

    expect(screen.getByTestId('pathname')).toHaveTextContent('/cart')
  })

  it('displays shop collection and prefills the customer phone', () => {
    renderCheckout()

    expect(
      screen.getByRole('heading', { name: 'Complete your order' })
    ).toBeInTheDocument()

    expect(screen.getByLabelText('Phone number')).toHaveValue(
      '+254712345678'
    )

    expect(screen.getByText('Pick up at our shop')).toBeInTheDocument()

    expect(
      screen.getByText(/ready for collection/i)
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Place order' })
    ).toBeInTheDocument()
  })

  it('renders the product details and totals in the order summary', () => {
    renderCheckout()

    const summary = within(screen.getByRole('complementary'))

    expect(
      summary.getByRole('img', { name: 'Dairy Meal' })
    ).toHaveAttribute('src', '/images/dairy-meal.webp')

    expect(summary.getByText('50 kg bag')).toBeInTheDocument()
    expect(summary.getByText('Qty: 2')).toBeInTheDocument()
    expect(summary.getAllByText('2 items')).toHaveLength(2)
    expect(summary.getAllByText('Ksh 1,700.00')).toHaveLength(3)
  })

  it('uses telephone input mode and hides the decorative pickup checkmark', () => {
    renderCheckout()

    expect(screen.getByLabelText('Phone number')).toHaveAttribute(
      'inputmode',
      'tel'
    )

    expect(
      document.querySelector('.checkout-pickup-check')
    ).toHaveAttribute('aria-hidden', 'true')
  })

  it('creates an order and clears the cart only after confirmation', async () => {
    const user = userEvent.setup()
    renderCheckout()

    await user.click(
      screen.getByRole('button', { name: 'Place order' })
    )

    expect(await screen.findByRole('heading', {
      name: 'Your order has been received!',
    })).toBeInTheDocument()

    expect(createCheckout).toHaveBeenCalledWith(
      {
        phone: '+254712345678',
        items: [{ variantId: 10, quantity: 2 }],
      },
      expect.any(String)
    )

    const idempotencyKey = createCheckout.mock.calls[0][1]

    expect(idempotencyKey.length).toBeGreaterThanOrEqual(16)

    expect(initiateCustomerMpesaPayment).toHaveBeenCalledWith(
      1,
      '+254712345678',
      expect.any(String)
    )

    const paymentKey = initiateCustomerMpesaPayment.mock.calls[0][2]

    expect(paymentKey.length).toBeGreaterThanOrEqual(16)
    expect(paymentKey).not.toBe(idempotencyKey)

    expect(clearCart).toHaveBeenCalledOnce()

    expect(screen.getByText('LIS-2026-0001')).toBeInTheDocument()
  })

  it('does not clear the cart when checkout fails', async () => {
    const user = userEvent.setup()

    createCheckout.mockRejectedValueOnce(
      new Error('Could not connect to the server.')
    )

    renderCheckout()

    await user.click(
      screen.getByRole('button', { name: 'Place order' })
    )

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Could not connect to the server.')

    expect(clearCart).not.toHaveBeenCalled()
    expect(
      screen.getByRole('button', { name: 'Place order' })
    ).toBeEnabled()
  })

  it('does not clear the cart when payment initiation fails', async () => {
    const user = userEvent.setup()

    initiateCustomerMpesaPayment.mockRejectedValueOnce(
      new Error('Could not initiate M-Pesa payment.')
    )

    renderCheckout()

    await user.click(
      screen.getByRole('button', { name: 'Place order' })
    )

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Could not initiate M-Pesa payment.')

    expect(createCheckout).toHaveBeenCalledOnce()
    expect(initiateCustomerMpesaPayment).toHaveBeenCalledOnce()
    expect(clearCart).not.toHaveBeenCalled()

    expect(
      screen.getByRole('button', { name: 'Place order' })
    ).toBeEnabled()
  })

  it('reuses the same idempotency key when retrying an ambiguous failure', async () => {
    const user = userEvent.setup()

    createCheckout
      .mockRejectedValueOnce(new Error('Network connection lost.'))
      .mockResolvedValueOnce(order)

    renderCheckout()

    await user.click(
      screen.getByRole('button', { name: 'Place order' })
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Network connection lost.'
    )

    const firstKey = createCheckout.mock.calls[0][1]

    await user.click(
      screen.getByRole('button', { name: 'Place order' })
    )

    expect(
      await screen.findByRole('heading', {
        name: 'Your order has been received!',
      })
    ).toBeInTheDocument()

    const secondKey = createCheckout.mock.calls[1][1]

    expect(secondKey).toBe(firstKey)
    expect(clearCart).toHaveBeenCalledOnce()
  })

  it('uses the server subtotal in the order confirmation', async () => {
    const user = userEvent.setup()

    createCheckout.mockResolvedValueOnce({
      ...order,
      subtotal: '1850.50',
    })

    renderCheckout()

    await user.click(
      screen.getByRole('button', { name: 'Place order' })
    )

    expect(
      await screen.findByText('Ksh 1,850.50')
    ).toBeInTheDocument()
  })

  it('allows the customer to edit the prefilled phone number', async () => {
    const user = userEvent.setup()
    renderCheckout()

    const phoneInput = screen.getByLabelText('Phone number')

    await user.clear(phoneInput)
    await user.type(phoneInput, '+254700000000')

    expect(phoneInput).toHaveValue('+254700000000')
  })

  it('resumes the active payment when a 409 conflict returns existing payment data', async () => {
    const user = userEvent.setup()
    createCheckout.mockResolvedValueOnce(order)
    initiateCustomerMpesaPayment.mockRejectedValueOnce(
      new ApiError('An active payment attempt is already in progress.', {
        status: 409,
        data: { ...payment, status: 'PROCESSING' },
      })
    )

    renderCheckout()

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(
      await screen.findByText(/Check your phone and wait for confirmation/i)
    ).toBeInTheDocument()
    expect(screen.getByText('PROCESSING')).toBeInTheDocument()
  })

  it('resumes a pending payment confirmation after browser refresh', () => {
    localStorage.setItem(
      'lisha-active-checkout-order',
      JSON.stringify({ ...order, payment: { ...payment, status: 'PENDING' } })
    )

    renderCheckout({ cartItems: [] })

    expect(
      screen.getByText(/Check your phone and enter your M-Pesa PIN/i)
    ).toBeInTheDocument()
    expect(screen.getByText('LIS-2026-0001')).toBeInTheDocument()
  })

  it('allows retrying payment after a cancelled or failed attempt', async () => {
    const user = userEvent.setup()
    createCheckout.mockResolvedValueOnce(order)
    initiateCustomerMpesaPayment
      .mockResolvedValueOnce({ ...payment, status: 'CANCELLED' })
      .mockResolvedValueOnce({ ...payment, id: 11, status: 'PENDING' })
    getCustomerPaymentStatus.mockResolvedValue({ ...payment, status: 'SUCCESS' })

    renderCheckout()

    await user.click(screen.getByRole('button', { name: 'Place order' }))

    expect(
      await screen.findByRole('heading', { name: 'Payment was cancelled' })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try payment again' }))

    expect(
      await screen.findByText(/Check your phone and enter your M-Pesa PIN/i)
    ).toBeInTheDocument()
    expect(initiateCustomerMpesaPayment).toHaveBeenCalledTimes(2)
    expect(initiateCustomerMpesaPayment.mock.calls[0][2]).not.toBe(
      initiateCustomerMpesaPayment.mock.calls[1][2]
    )
  })
})
