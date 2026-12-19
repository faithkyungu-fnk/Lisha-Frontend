import { apiRequest } from './apiClient'

function buildQuery(params = {}) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return

    const backendKey = {
      perPage: 'per_page',
      paymentMethod: 'payment_method',
      collectionStatus: 'collection_status',
    }[key] || key

    query.set(backendKey, String(value))
  })

  const result = query.toString()
  return result ? `?${result}` : ''
}

function normalizePagination(rawPagination, orders) {
  const raw = rawPagination ?? {}

  const totalValue = Number(raw.total ?? orders.length)
  const perPageValue = Number(
    raw.per_page ?? raw.perPage ?? Math.max(orders.length, 1)
  )
  const pageValue = Number(raw.page ?? 1)

  const total = Number.isFinite(totalValue) && totalValue >= 0
    ? totalValue
    : orders.length

  const perPage = Number.isFinite(perPageValue) && perPageValue > 0
    ? perPageValue
    : Math.max(orders.length, 1)

  const page = Number.isFinite(pageValue) && pageValue > 0
    ? Math.floor(pageValue)
    : 1

  const calculatedPages = Math.max(1, Math.ceil(total / perPage))
  const suppliedPages = Number(
    raw.pages ?? raw.total_pages ?? raw.page_count ?? calculatedPages
  )

  const pages = Number.isFinite(suppliedPages) && suppliedPages > 0
    ? Math.floor(suppliedPages)
    : calculatedPages

  return {
    ...raw,
    page,
    per_page: perPage,
    total,
    pages,
  }
}

export async function getStaffOrders(params = {}) {
  const payload = await apiRequest(
    `/staff/orders${buildQuery(params)}`
  )

  if (!payload || !Array.isArray(payload.data)) {
    throw new Error('The staff orders endpoint returned an invalid response.')
  }

  return {
    orders: payload.data,
    pagination: normalizePagination(payload.pagination, payload.data),
  }
}

export async function getStaffOrder(orderId) {
  const payload = await apiRequest(`/staff/orders/${orderId}`)
  const order = payload?.data ?? payload

  if (!order || typeof order !== 'object' || Array.isArray(order)) {
    throw new Error('The order details response was invalid.')
  }

  return order
}

export async function collectStaffOrder(orderId) {
  return apiRequest(`/staff/orders/${orderId}/collection`, {
    method: 'PATCH',
    body: {},
  })
}
