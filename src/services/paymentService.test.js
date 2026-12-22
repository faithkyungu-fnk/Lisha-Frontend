
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiRequest } from './apiClient'
import { initiateCustomerMpesaPayment } from './paymentService'

vi.mock('./apiClient', () => ({
  apiRequest: vi.fn(),
  unwrapData: (payload) =>
    payload &&
    typeof payload === 'object' &&
    Object.prototype.hasOwnProperty.call(payload, 'data')
      ? payload.data
      : payload,
}))

const validPayment = {
  id: 15,
  order_id: 42,
  method: 'MPESA',
  provider: 'MPESA',
  status: 'PENDING',
  amount: '1300.00',
  phone_number: '254712345678',
}

const orderId = 42
const phoneNumber = '254712345678'
const idempotencyKey = 'payment-reference-12345'

afterEach(() => {
  vi.clearAllMocks()
})

describe('paymentService', () => {
  it('initiates customer M-Pesa payment using the correct endpoint and payload', async () => {
    apiRequest.mockResolvedValue({
      message: 'M-Pesa STK Push submitted.',
      data: validPayment,
    })

    await expect(
      initiateCustomerMpesaPayment(
        orderId,
        phoneNumber,
        idempotencyKey
      )
    ).resolves.toEqual(validPayment)

    expect(apiRequest).toHaveBeenCalledWith(
      `/orders/${orderId}/payments/mpesa`,
      {
        method: 'POST',
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
        body: {
          phone_number: phoneNumber,
        },
      }
    )
  })

  it.each([0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, null, '42'])(
    'rejects an invalid order ID: %s',
    async (invalidOrderId) => {
      await expect(
        initiateCustomerMpesaPayment(
          invalidOrderId,
          phoneNumber,
          idempotencyKey
        )
      ).rejects.toThrow('A valid order reference is required.')

      expect(apiRequest).not.toHaveBeenCalled()
    }
  )

  it.each(['', '   ', null, undefined, 123])(
    'rejects an invalid phone number: %s',
    async (invalidPhone) => {
      await expect(
        initiateCustomerMpesaPayment(
          orderId,
          invalidPhone,
          idempotencyKey
        )
      ).rejects.toThrow('A valid M-Pesa phone number is required.')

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
  ])('rejects an invalid payment idempotency key: %s', async (key) => {
    await expect(
      initiateCustomerMpesaPayment(orderId, phoneNumber, key)
    ).rejects.toThrow('A valid payment reference is required.')

    expect(apiRequest).not.toHaveBeenCalled()
  })

  it.each(['PENDING', 'PROCESSING', 'SUCCESS', 'FAILED'])(
    'accepts the %s payment status',
    async (status) => {
      apiRequest.mockResolvedValue({
        data: {
          ...validPayment,
          status,
        },
      })

      await expect(
        initiateCustomerMpesaPayment(
          orderId,
          phoneNumber,
          idempotencyKey
        )
      ).resolves.toMatchObject({ status })
    }
  )

  it.each([
    [{ ...validPayment, id: null }],
    [{ ...validPayment, order_id: 99 }],
    [{ ...validPayment, method: 'CASH' }],
    [{ ...validPayment, provider: 'OTHER' }],
    [{ ...validPayment, status: 'UNKNOWN' }],
    [null],
    ['invalid payment'],
  ])('rejects a malformed payment confirmation', async (payment) => {
    apiRequest.mockResolvedValue({ data: payment })

    await expect(
      initiateCustomerMpesaPayment(
        orderId,
        phoneNumber,
        idempotencyKey
      )
    ).rejects.toThrow(
      'The server returned an invalid payment confirmation.'
    )
  })

  it('propagates backend errors without changing them', async () => {
    apiRequest.mockRejectedValue(
      new Error('Order not found.')
    )

    await expect(
      initiateCustomerMpesaPayment(
        orderId,
        phoneNumber,
        idempotencyKey
      )
    ).rejects.toThrow('Order not found.')
  })
})
