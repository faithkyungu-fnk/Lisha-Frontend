import { apiRequest } from './apiClient'

const TRAINING_BASE = '/training'

function buildQuery(params = {}) {
  const query = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return

    const backendKey = {
      perPage: 'per_page',
      contentType: 'content_type',
    }[key] || key

    query.set(backendKey, String(value))
  })

  const result = query.toString()
  return result ? `?${result}` : ''
}

function normalizeList(payload) {
  return {
    items: Array.isArray(payload?.data) ? payload.data : [],
    pagination: payload?.pagination || null,
  }
}

function unwrapData(payload) {
  return payload?.data ?? payload
}

export async function getPublicTrainingResources(params = {}) {
  return normalizeList(
    await apiRequest(`${TRAINING_BASE}/resources${buildQuery(params)}`)
  )
}

export async function getPublicTrainingResource(resourceId) {
  return unwrapData(
    await apiRequest(`${TRAINING_BASE}/resources/${resourceId}`)
  )
}

export async function getAdminTrainingResources(params = {}) {
  return normalizeList(
    await apiRequest(
      `${TRAINING_BASE}/admin/resources${buildQuery(params)}`
    )
  )
}

export async function getAdminTrainingResource(resourceId) {
  return unwrapData(
    await apiRequest(
      `${TRAINING_BASE}/admin/resources/${resourceId}`
    )
  )
}

export async function createTrainingResource(payload) {
  return unwrapData(
    await apiRequest(`${TRAINING_BASE}/admin/resources`, {
      method: 'POST',
      body: payload,
    })
  )
}

export async function updateTrainingResource(resourceId, payload) {
  return unwrapData(
    await apiRequest(`${TRAINING_BASE}/admin/resources/${resourceId}`, {
      method: 'PATCH',
      body: payload,
    })
  )
}

export async function updateTrainingResourceStatus(resourceId, status) {
  return unwrapData(
    await apiRequest(
      `${TRAINING_BASE}/admin/resources/${resourceId}/status`,
      {
        method: 'PATCH',
        body: { status },
      }
    )
  )
}
