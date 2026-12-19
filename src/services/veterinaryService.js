import { apiRequest } from './apiClient'

function buildQuery(params = {}) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return

    const backendKey = {
      perPage: 'per_page',
      assignedStaffId: 'assigned_staff_id',
    }[key] || key

    query.set(backendKey, String(value))
  })

  const result = query.toString()
  return result ? `?${result}` : ''
}

function normalizePagination(raw = {}, items = []) {
  const total = Number(raw.total ?? items.length)
  const perPage = Number(raw.per_page ?? raw.perPage ?? 20)
  const page = Number(raw.page ?? 1)
  const calculatedPages = Math.max(1, Math.ceil(total / Math.max(perPage, 1)))
  const pages = Number(raw.total_pages ?? raw.pages ?? calculatedPages)

  return {
    page: Number.isFinite(page) && page > 0 ? Math.floor(page) : 1,
    per_page: Number.isFinite(perPage) && perPage > 0
      ? Math.floor(perPage)
      : 20,
    total: Number.isFinite(total) && total >= 0 ? total : items.length,
    pages: Number.isFinite(pages) && pages > 0
      ? Math.floor(pages)
      : calculatedPages,
  }
}

function unwrapBooking(payload) {
  const booking = payload?.data ?? payload

  if (!booking || typeof booking !== 'object' || Array.isArray(booking)) {
    throw new Error('The veterinary booking response was invalid.')
  }

  return booking
}

function unwrapBookingList(payload) {
  if (!payload || !Array.isArray(payload.data)) {
    throw new Error('The veterinary bookings endpoint returned an invalid response.')
  }

  return {
    bookings: payload.data,
    pagination: normalizePagination(payload.pagination, payload.data),
  }
}

// Staff and admin management

export async function getStaffBookings(params = {}) {
  const payload = await apiRequest(
    `/veterinary/admin/bookings${buildQuery(params)}`
  )

  return unwrapBookingList(payload)
}

export async function getStaffBooking(bookingId) {
  const payload = await apiRequest(
    `/veterinary/admin/bookings/${bookingId}`
  )

  return unwrapBooking(payload)
}

export async function scheduleBooking(bookingId, details) {
  const payload = await apiRequest(
    `/veterinary/admin/bookings/${bookingId}/schedule`,
    {
      method: 'PATCH',
      body: details,
    }
  )

  return unwrapBooking(payload)
}

export async function updateBookingStatus(bookingId, status) {
  const payload = await apiRequest(
    `/veterinary/admin/bookings/${bookingId}/status`,
    {
      method: 'PATCH',
      body: { status },
    }
  )

  return unwrapBooking(payload)
}

export async function updateBookingNotes(bookingId, notes) {
  const payload = await apiRequest(
    `/veterinary/admin/bookings/${bookingId}/notes`,
    {
      method: 'PATCH',
      body: notes,
    }
  )

  return unwrapBooking(payload)
}

export async function getStaffDirectory() {
  const payload = await apiRequest('/staff/directory')

  if (!payload || !Array.isArray(payload.data)) {
    throw new Error('The staff directory endpoint returned an invalid response.')
  }

  return payload.data
}

// Customer self-service

export async function getCustomerBookings(params = {}) {
  const payload = await apiRequest(
    `/veterinary/bookings${buildQuery(params)}`
  )

  return unwrapBookingList(payload)
}

export async function getCustomerBooking(bookingId) {
  const payload = await apiRequest(`/veterinary/bookings/${bookingId}`)
  return unwrapBooking(payload)
}

export async function createCustomerBooking(details) {
  const payload = await apiRequest('/veterinary/bookings', {
    method: 'POST',
    body: details,
  })

  return unwrapBooking(payload)
}

export async function cancelCustomerBooking(bookingId) {
  const payload = await apiRequest(
    `/veterinary/bookings/${bookingId}/cancel`,
    {
      method: 'PATCH',
      body: {},
    }
  )

  return unwrapBooking(payload)
}
