import { apiRequest, unwrapData } from './apiClient'

const MAX_CHECKOUT_ITEMS = 20

function isPositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0
}

export async function createCheckout({ items, phone }, idempotencyKey) {
  if (
    !Array.isArray(items) ||
    items.length < 1 ||
    items.length > MAX_CHECKOUT_ITEMS
  ) {
    throw new Error(
      `Checkout must contain between 1 and ${MAX_CHECKOUT_ITEMS} items.`
    )
  }

  if (
    !items.every(
      (item) =>
        item &&
        isPositiveInteger(item.variantId) &&
        isPositiveInteger(item.quantity)
    )
  ) {
    throw new Error('The cart contains an invalid product or quantity.')
  }

  const variantIds = items.map((item) => item.variantId)

  if (new Set(variantIds).size !== variantIds.length) {
    throw new Error('The cart contains duplicate product variants.')
  }

  if (typeof phone !== 'string' || !phone.trim()) {
    throw new Error('A valid phone number is required.')
  }

  if (
    typeof idempotencyKey !== 'string' ||
    idempotencyKey.trim().length < 16 ||
    idempotencyKey.trim().length > 100
  ) {
    throw new Error('A valid checkout reference is required.')
  }

  const payload = {
    fulfillment_method: 'PICKUP',
    payment_method: 'MPESA',
    phone: phone.trim(),
    items: items.map(({ variantId, quantity }) => ({
      variant_id: variantId,
      quantity,
    })),
  }

  const response = await apiRequest('/checkout', {
    method: 'POST',
    headers: {
      'Idempotency-Key': idempotencyKey.trim(),
    },
    body: payload,
  })

  const order = unwrapData(response)

  if (
    !order ||
    typeof order !== 'object' ||
    !isPositiveInteger(order.id) ||
    typeof order.order_number !== 'string' ||
    !order.order_number ||
    order.status !== 'PENDING_PAYMENT' ||
    order.payment_method !== 'MPESA' ||
    order.currency !== 'KES' ||
    typeof order.subtotal !== 'string' ||
    !Array.isArray(order.items) ||
    !Array.isArray(order.reservations)
  ) {
    throw new Error('The server returned an invalid checkout confirmation.')
  }

  return order
}
