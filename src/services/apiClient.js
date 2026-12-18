export class ApiError extends Error {
  constructor(message, { status } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'
).replace(/\/+$/, '')

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

async function parseResponse(response) {
  if (response.status === 204) {
    return null
  }

  let payload

  try {
    payload = await response.json()
  } catch {
    throw new Error('The server returned an invalid response.')
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object'
        ? payload.error || payload.message
        : null

    throw new ApiError(
      message || `Request failed with status ${response.status}.`,
      { status: response.status }
    )
  }

  return payload
}

async function fetchResponse(url, options) {
  try {
    return await fetch(url, options)
  } catch {
    throw new Error(
      'Could not connect to the server. Check your internet connection and try again.'
    )
  }
}

async function getCsrfToken() {
  const response = await fetchResponse(`${API_BASE_URL}/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  })

  const payload = await parseResponse(response)

  if (
    !payload ||
    typeof payload.csrf_token !== 'string' ||
    !payload.csrf_token
  ) {
    throw new Error('The server did not provide a valid security token.')
  }

  return payload.csrf_token
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const headers = new Headers(options.headers || {})

  headers.set('Accept', 'application/json')

  const requestOptions = {
    ...options,
    method,
    headers,
    credentials: 'include',
  }

  delete requestOptions.body

  if (UNSAFE_METHODS.has(method)) {
    const csrfToken = await getCsrfToken()
    headers.set('X-CSRFToken', csrfToken)
  }

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
    requestOptions.body = JSON.stringify(options.body)
  }

  const response = await fetchResponse(
    `${API_BASE_URL}${path}`,
    requestOptions
  )

  return parseResponse(response)
}

export function unwrapData(payload) {
  if (
    payload &&
    typeof payload === 'object' &&
    Object.prototype.hasOwnProperty.call(payload, 'data')
  ) {
    return payload.data
  }

  return payload
}
