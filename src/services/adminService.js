import { apiRequest } from './apiClient'

function buildQuery(params = {}) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return

    const backendKey = {
      categoryId: 'category_id',
      isActive: 'is_active',
      perPage: 'per_page',
      stockStatus: 'stock_status',
      variantId: 'variant_id',
      movementType: 'movement_type',
      paymentMethod: 'payment_method',
      collectionStatus: 'collection_status',
      fromDate: 'from_date',
      toDate: 'to_date',
    }[key] || key

    query.set(backendKey, String(value))
  })

  const result = query.toString()
  return result ? `?${result}` : ''
}

function normalizeList(payload) {
  const items = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : []

  return {
    items,
    pagination: payload?.pagination || null,
  }
}

export async function getAdminProducts(params = {}) {
  return normalizeList(
    await apiRequest(`/admin/products${buildQuery(params)}`)
  )
}

export async function getAdminCategories() {
  const payload = await apiRequest('/admin/categories')
  return Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : []
}

export async function createAdminProduct(payload) {
  return apiRequest('/admin/products', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminProduct(productId, payload) {
  return apiRequest(`/admin/products/${productId}`, {
    method: 'PATCH',
    body: payload,
  })
}

export async function updateAdminProductStatus(productId, isActive) {
  return apiRequest(`/admin/products/${productId}/status`, {
    method: 'PATCH',
    body: { is_active: isActive },
  })
}

export async function getAdminInventory(params = {}) {
  return normalizeList(
    await apiRequest(`/admin/inventory${buildQuery(params)}`)
  )
}

export async function getAdminInventoryItem(variantId) {
  return apiRequest(`/admin/inventory/${variantId}`)
}

export async function updateInventoryThreshold(variantId, threshold) {
  return apiRequest(`/admin/inventory/${variantId}/threshold`, {
    method: 'PATCH',
    body: { low_stock_threshold: threshold },
  })
}

export async function createInventoryMovement(variantId, payload) {
  return apiRequest(`/admin/inventory/${variantId}/movements`, {
    method: 'POST',
    body: payload,
  })
}

export async function getAdminStockMovements(params = {}) {
  return normalizeList(
    await apiRequest(`/admin/inventory/movements${buildQuery(params)}`)
  )
}

export const getInventoryMovements = getAdminStockMovements

export async function getAdminOrders(params = {}) {
  return normalizeList(
    await apiRequest(`/admin/orders${buildQuery(params)}`)
  )
}

export async function getAdminSalesSummary(params = {}) {
  return apiRequest(`/admin/sales/summary${buildQuery(params)}`)
}

export async function getAdminSales(params = {}) {
  return normalizeList(
    await apiRequest(`/admin/sales${buildQuery(params)}`)
  )
}

export async function getAdminSalesReports(params = {}) {
  const path = `/admin/sales/reports${buildQuery(params)}`
  return apiRequest(path, { method: 'GET', headers: { 'Accept': 'application/json' } })
}

export async function getAdminStaff(params = {}) {
  return normalizeList(
    await apiRequest(`/admin/staff${buildQuery(params)}`)
  )
}

export async function createAdminStaff(payload) {
  return apiRequest('/admin/staff', {
    method: 'POST',
    body: payload,
  })
}

export async function updateAdminStaff(staffId, payload) {
  return apiRequest(`/admin/staff/${staffId}`, {
    method: 'PATCH',
    body: payload,
  })
}

export async function getAdminOrder(orderId) {
  const payload = await apiRequest(`/admin/orders/${orderId}`)
  return payload?.data ?? payload
}

export async function collectAdminOrder(orderId) {
  const payload = await apiRequest(`/admin/orders/${orderId}/collection`, {
    method: 'PATCH',
  })
  return payload
}

export async function createAdminCategory(payload) {
  const response = await apiRequest('/admin/categories', {
    method: 'POST',
    body: payload,
  })
  return response?.data ?? response
}

export async function updateAdminCategory(categoryId, payload) {
  const response = await apiRequest(`/admin/categories/${categoryId}`, {
    method: 'PATCH',
    body: payload,
  })
  return response?.data ?? response
}

export async function getAdminCustomers(params = {}) {
  return normalizeList(
    await apiRequest(`/admin/customers${buildQuery(params)}`)
  )
}

export async function getAdminCustomer(customerId) {
  const payload = await apiRequest(`/admin/customers/${customerId}`)
  return payload?.data ?? payload
}

export async function getAdminCustomerOrders(customerId, params = {}) {
  return normalizeList(
    await apiRequest(
      `/admin/customers/${customerId}/orders${buildQuery(params)}`
    )
  )
}

export async function updateAdminCustomerStatus(customerId, isActive) {
  const payload = await apiRequest(`/admin/customers/${customerId}/status`, {
    method: 'PATCH',
    body: { is_active: isActive },
  })

  return payload?.data ?? payload
}

export async function resetAdminCustomerPassword(customerId, payload = {}) {
  const response = await apiRequest(
    `/admin/customers/${customerId}/reset-password`,
    {
      method: 'POST',
      body: payload,
    }
  )

  return response?.data ?? response
}
