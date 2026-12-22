import { apiRequest } from './apiClient'

function buildQuery(params = {}) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return

    const backendKey = {
      perPage: 'per_page',
    }[key] || key

    query.set(backendKey, String(value))
  })

  const result = query.toString()
  return result ? `?${result}` : ''
}

function unwrap(payload) {
  return payload?.data ?? payload
}

export async function getPosCatalogue(params = {}) {
  const payload = await apiRequest(
    `/pos/catalogue${buildQuery(params)}`
  )

  if (!payload || !Array.isArray(payload.data)) {
    throw new Error('The POS catalogue returned an invalid product response.')
  }

  return {
    products: payload.data,
    categories: Array.isArray(payload.categories)
      ? payload.categories
      : [],
    pagination: payload.pagination ?? null,
    total: Number(payload.pagination?.total ?? 0),
  }
}

export async function createPosOrder(items, idempotencyKey) {
  const payload = await apiRequest('/pos/orders', {
    method: 'POST',
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
    body: { items },
  })

  return unwrap(payload)
}

export async function recordPosPayment(
  orderId,
  payment,
  idempotencyKey
) {
  const payload = await apiRequest(`/orders/${orderId}/payments`, {
    method: 'POST',
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
    body: payment,
  })

  return unwrap(payload)
}

export async function recordStaffPosCashPayment(
  orderId,
  payment,
  idempotencyKey,
) {
  const payload = await apiRequest(
    `/pos/orders/${orderId}/cash-payment`,
    {
      method: 'POST',
      headers: { 'Idempotency-Key': idempotencyKey },
      body: payment,
    },
  )

  return unwrap(payload)
}

export async function getPosPaymentStatus(orderId, paymentId) {
  const payload = await apiRequest(
    `/orders/${orderId}/payments/${paymentId}`,
    {
      method: 'GET',
      cache: 'no-store',
    }
  )

  return unwrap(payload)
}
