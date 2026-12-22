import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from './apiClient'
import { createCheckout } from './checkoutService'

vi.mock('./apiClient', () => ({
  apiRequest: vi.fn(),
  unwrapData: (payload) =>
    payload &&
    typeof payload === 'object' &&
    Object.prototype.hasOwnProperty.call(payload, 'data')
      ? payload.data
      : payload,
}))

const validOrder = {
  id: 1,
  order_number: 'LIS-ABC123DEF456',
  status: 'PENDING_PAYMENT',
  payment_method: 'MPESA',
  currency: 'KES',
  subtotal: '1300.00',
  fulfillment_method: 'PICKUP',
  phone: '+254712345678',
  items: [
    {
      variant_id: 1,
      quantity: 2,
      unit_price: '650.00',
      line_total: '1300.00',
    },
  ],
  reservations: [
    {
      variant_id: 1,
      quantity: 2,
      status: 'RESERVED',
      expires_at: '2026-12-18T06:00:00+00:00',
    },
  ],
}

const validCheckout = {
  items: [{ variantId: 1, quantity: 2 }],
  phone: ' +254712345678 ',
}

const idempotencyKey = 'checkout-reference-12345'

afterEach(() => {
  vi.clearAllMocks()
})

describe('checkoutService', () => {
  it('creates a pickup checkout using backend field names', async () => {
    apiRequest.mockResolvedValue({
      message: 'Checkout created successfully.',
      data: validOrder,
    })

    await expect(
      createCheckout(validCheckout, idempotencyKey)
    ).resolves.toEqual(validOrder)

    expect(apiRequest).toHaveBeenCalledWith('/checkout', {
      method: 'POST',
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
      body: {
        fulfillment_method: 'PICKUP',
        payment_method: 'MPESA',
        phone: '+254712345678',
        items: [{ variant_id: 1, quantity: 2 }],
      },
    })
  })

  it('supports multiple distinct variants', async () => {
    apiRequest.mockResolvedValue({ data: validOrder })

    await createCheckout(
      {
        phone: '+254712345678',
        items: [
          { variantId: 1, quantity: 2 },
          { variantId: 2, quantity: 3 },
        ],
      },
      idempotencyKey
    )

    expect(apiRequest.mock.calls[0][1].body.items).toEqual([
      { variant_id: 1, quantity: 2 },
      { variant_id: 2, quantity: 3 },
    ])
  })

  it.each([
    [[], 'Checkout must contain between 1 and 20 items.'],
    [Array.from({ length: 21 }, (_, index) => ({
      variantId: index + 1,
      quantity: 1,
    })), 'Checkout must contain between 1 and 20 items.'],
    [[{ variantId: 0, quantity: 1 }], 'The cart contains an invalid product or quantity.'],
    [[{ variantId: 1, quantity: 0 }], 'The cart contains an invalid product or quantity.'],
    [[{ variantId: 1, quantity: 1.5 }], 'The cart contains an invalid product or quantity.'],
    [[{ variantId: 1, quantity: Number.MAX_SAFE_INTEGER + 1 }], 'The cart contains an invalid product or quantity.'],
    [[{ variantId: 1, quantity: 1 }, { variantId: 1, quantity: 2 }], 'The cart contains duplicate product variants.'],
  ])('rejects invalid items before making a request', async (items, message) => {
    await expect(
      createCheckout({ items, phone: '+254712345678' }, idempotencyKey)
    ).rejects.toThrow(message)

    expect(apiRequest).not.toHaveBeenCalled()
  })

  it.each(['', '   ', null, undefined, 123])(
    'rejects an invalid phone number: %s',
    async (phone) => {
      await expect(
        createCheckout({ items: validCheckout.items, phone }, idempotencyKey)
      ).rejects.toThrow('A valid phone number is required.')

      expect(apiRequest).not.toHaveBeenCalled()
    }
  )

  it.each([
    '',
    'short',
    'x'.repeat(101),
    null,
    undefined,
    123,
  ])('rejects an invalid idempotency key: %s', async (key) => {
    await expect(
      createCheckout(validCheckout, key)
    ).rejects.toThrow('A valid checkout reference is required.')

    expect(apiRequest).not.toHaveBeenCalled()
  })

  it('rejects a malformed server confirmation', async () => {
    apiRequest.mockResolvedValue({
      data: {
        ...validOrder,
        order_number: '',
      },
    })

    await expect(
      createCheckout(validCheckout, idempotencyKey)
    ).rejects.toThrow(
      'The server returned an invalid checkout confirmation.'
    )
  })

  it.each([undefined, null, 0, -1, 1.5, '1'])(
    'rejects a checkout response with an invalid order ID: %s',
    async (id) => {
      apiRequest.mockResolvedValue({
        data: {
          ...validOrder,
          id,
        },
      })

      await expect(
        createCheckout(validCheckout, idempotencyKey)
      ).rejects.toThrow(
        'The server returned an invalid checkout confirmation.'
      )
    }
  )

  it('rejects a checkout response with an unexpected status', async () => {
    apiRequest.mockResolvedValue({
      data: {
        ...validOrder,
        status: 'PAID',
      },
    })

    await expect(
      createCheckout(validCheckout, idempotencyKey)
    ).rejects.toThrow(
      'The server returned an invalid checkout confirmation.'
    )
  })

  it('propagates backend errors without changing them', async () => {
    apiRequest.mockRejectedValue(
      new Error('Insufficient stock for Hybrid Maize Seeds.')
    )

    await expect(
      createCheckout(validCheckout, idempotencyKey)
    ).rejects.toThrow(
      'Insufficient stock for Hybrid Maize Seeds.'
    )
  })
})
