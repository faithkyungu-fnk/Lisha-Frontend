const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'
).replace(/\/+$/, '')

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

let csrfTokenRequest = null

export class ApiError extends Error {
  constructor(message, { status = null, code = null, payload = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.payload = payload
  }
}

function getErrorMessage(payload, status) {
  if (payload && typeof payload === 'object') {
    if (typeof payload.error === 'string' && payload.error.trim()) {
      return payload.error
    }

    if (typeof payload.message === 'string' && payload.message.trim()) {
      return payload.message
    }
  }

  return `Request failed with status ${status}.`
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null
  }

  let payload

  try {
    payload = await response.json()
  } catch {
    throw new ApiError('The server returned an invalid response.', {
      status: response.status,
    })
  }

  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload, response.status), {
      status: response.status,
      code:
        payload &&
        typeof payload === 'object' &&
        typeof payload.code === 'string'
          ? payload.code
          : null,
      payload,
    })
  }

  return payload
}

async function fetchResponse(url, options) {
  try {
    return await fetch(url, options)
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }

    throw new ApiError(
      'Could not connect to the server. Check your internet connection and try again.'
    )
  }
}

async function fetchCsrfToken() {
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
    throw new ApiError('The server did not provide a valid security token.', {
      status: response.status,
      payload,
    })
  }

  return payload.csrf_token
}

function getCsrfToken() {
  if (!csrfTokenRequest) {
    csrfTokenRequest = fetchCsrfToken().finally(() => {
      csrfTokenRequest = null
    })
  }

  return csrfTokenRequest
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
