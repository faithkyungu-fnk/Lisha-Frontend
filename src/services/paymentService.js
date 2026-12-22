
import { apiRequest, unwrapData } from './apiClient'

const PAYMENT_STATUSES = new Set([
  'PENDING',
  'PROCESSING',
  'SUCCESS',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
])

export async function initiateCustomerMpesaPayment(
  orderId,
  phoneNumber,
  idempotencyKey
) {
  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    throw new Error('A valid order reference is required.')
  }

  if (typeof phoneNumber !== 'string' || !phoneNumber.trim()) {
    throw new Error('A valid M-Pesa phone number is required.')
  }

  if (
    typeof idempotencyKey !== 'string' ||
    idempotencyKey.trim().length < 16 ||
    idempotencyKey.trim().length > 100
  ) {
    throw new Error('A valid payment reference is required.')
  }

  const response = await apiRequest(
    `/orders/${orderId}/payments/mpesa`,
    {
      method: 'POST',
      headers: {
        'Idempotency-Key': idempotencyKey.trim(),
      },
      body: {
        phone_number: phoneNumber.trim(),
      },
    }
  )

  const payment = unwrapData(response)

  if (
    !payment ||
    typeof payment !== 'object' ||
    !Number.isSafeInteger(payment.id) ||
    payment.id <= 0 ||
    payment.order_id !== orderId ||
    payment.method !== 'MPESA' ||
    payment.provider !== 'MPESA' ||
    !PAYMENT_STATUSES.has(payment.status)
  ) {
    throw new Error('The server returned an invalid payment confirmation.')
  }

  return payment
}

export async function getCustomerPaymentStatus(orderId, paymentId) {
  if (!Number.isSafeInteger(orderId) || orderId <= 0) {
    throw new Error('A valid order reference is required.')
  }

  if (!Number.isSafeInteger(paymentId) || paymentId <= 0) {
    throw new Error('A valid payment reference is required.')
  }

  const response = await apiRequest(
    `/orders/${orderId}/payments/${paymentId}`,
    {
      method: 'GET',
      cache: 'no-store',
    }
  )

  const payment = unwrapData(response)

  if (
    !payment ||
    typeof payment !== 'object' ||
    !Number.isSafeInteger(payment.id) ||
    payment.id <= 0 ||
    payment.order_id !== orderId ||
    !PAYMENT_STATUSES.has(payment.status)
  ) {
    throw new Error('The server returned an invalid payment status.')
  }

  return payment
}
