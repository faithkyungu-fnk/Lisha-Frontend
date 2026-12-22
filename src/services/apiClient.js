export class ApiError extends Error {
  constructor(message, { status, data } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

// Always call the same origin as the site. Vercel rewrites /api to the backend
// in production, and the Vite dev server proxies /api to the local backend.
// Do not read VITE_API_BASE_URL here: a backend URL set in the hosting
// environment makes the browser call the backend cross-site, and private
// windows block the session cookie, which breaks the CSRF check.
const API_BASE_URL = '/api'

const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

const CACHE_TTL_MS = 60 * 1000
const OFFLINE_CACHE_PREFIX = 'lisha-api-cache:'
const OFFLINE_CACHE_TTL_MS = 5 * 60 * 1000
const OFFLINE_CACHE_PATHS = ['/products', '/categories']
const responseCache = new Map()
const pendingGets = new Map()

function isOfflineCacheable(path) {
  return OFFLINE_CACHE_PATHS.some(
    (prefix) =>
      path === prefix ||
      path.startsWith(`${prefix}?`) ||
      path.startsWith(`${prefix}/`)
  )
}

function readOfflineEntry(cacheKey) {
  try {
    const raw = localStorage.getItem(`${OFFLINE_CACHE_PREFIX}${cacheKey}`)
    if (!raw) return null

    const entry = JSON.parse(raw)

    if (
      entry &&
      typeof entry === 'object' &&
      typeof entry.savedAt === 'number' &&
      entry.data !== undefined
    ) {
      return entry
    }
  } catch {
    // Storage can be unavailable or full. Fall back to network only.
  }

  return null
}

function saveOfflineEntry(cacheKey, data) {
  try {
    localStorage.setItem(
      `${OFFLINE_CACHE_PREFIX}${cacheKey}`,
      JSON.stringify({ data, savedAt: Date.now() })
    )
  } catch {
    // Ignore storage quota errors.
  }
}

function isBrowserOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

export function clearApiCache() {
  responseCache.clear()
  pendingGets.clear()
  memoizedGets.clear()
}

// Memoized GET results are reused across rapid re-renders, for example
// when a route component remounts on refresh. Keep them keyed by path
// and request options so the same in-flight request is not duplicated.
const memoizedGets = new Map()

export function getMemoizedGetCall(path, options = {}) {
  const cacheKey = `${API_BASE_URL}${path}`
  const existing = memoizedGets.get(cacheKey)

  if (existing && (options.headers == null || Object.entries(options.headers).every(([k, v]) => existing.headers?.get(k) === v))) {
    return existing.call
  }

  let request
  const call = async () => {
    if (!request) {
      request = apiRequest(path, options)
      memoizedGets.set(cacheKey, { call, headers: new Headers(options.headers || {}) })
    }

    return request
  }

  memoizedGets.set(cacheKey, { call, headers: new Headers(options.headers || {}) })
  return call
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null
  }

  let payload

  try {
    payload = await response.json()
  } catch {
    if (!response.ok) {
      throw new ApiError(
        `Request failed with status ${response.status}.`,
        { status: response.status }
      )
    }

    throw new Error('The server returned an invalid response.')
  }

  if (!response.ok) {
    const message =
      payload && typeof payload === 'object'
        ? payload.error || payload.message
        : null

    throw new ApiError(
      message || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        data:
          payload && typeof payload === 'object' ? payload.data : undefined,
      }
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
    cache: 'no-store',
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

function isCsrfFailure(response, payload) {
  return (
    response.status === 400 &&
    payload &&
    typeof payload === 'object' &&
    typeof payload.error === 'string' &&
    payload.error.toLowerCase().includes('csrf')
  )
}

async function sendUnsafeRequest(url, requestOptions, headers) {
  const attempt = async () => {
    const csrfToken = await getCsrfToken()
    headers.set('X-CSRFToken', csrfToken)
    return fetchResponse(url, requestOptions)
  }

  let response = await attempt()

  if (response.status === 400) {
    const payload = await response
      .clone()
      .json()
      .catch(() => null)

    // The session may have rotated since the token was issued (for example
    // after login in another tab). Fetch a fresh token and try again once.
    if (isCsrfFailure(response, payload)) {
      response = await attempt()
    }
  }

  return response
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

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
    requestOptions.body = JSON.stringify(options.body)
  }

  if (method === 'GET') {
    const cacheKey = `${API_BASE_URL}${path}`
    const cached = responseCache.get(cacheKey)

    if (cached && cached.expiresAt > Date.now()) {
      return cached.data
    }

    const pending = pendingGets.get(cacheKey)

    if (pending) {
      return pending
    }

    const cacheable = isOfflineCacheable(path)
    const savedEntry = cacheable ? readOfflineEntry(cacheKey) : null

    if (savedEntry) {
      const isFresh =
        Date.now() - savedEntry.savedAt < OFFLINE_CACHE_TTL_MS

      if (isFresh || isBrowserOffline()) {
        responseCache.set(cacheKey, {
          data: savedEntry.data,
          expiresAt: isFresh
            ? savedEntry.savedAt + OFFLINE_CACHE_TTL_MS
            : Date.now() + CACHE_TTL_MS,
        })
        return savedEntry.data
      }
    }

    const request = fetchResponse(cacheKey, requestOptions)
      .then(parseResponse)
      .then((data) => {
        responseCache.set(cacheKey, {
          data,
          expiresAt: Date.now() + CACHE_TTL_MS,
        })

        if (cacheable) {
          saveOfflineEntry(cacheKey, data)
        }

        return data
      })
      .catch((error) => {
        // Show the last saved copy when the connection is down.
        if (savedEntry) {
          return savedEntry.data
        }

        throw error
      })
      .finally(() => {
        pendingGets.delete(cacheKey)
      })

    pendingGets.set(cacheKey, request)
    return request
  }

  const url = `${API_BASE_URL}${path}`

  const response = UNSAFE_METHODS.has(method)
    ? await sendUnsafeRequest(url, requestOptions, headers)
    : await fetchResponse(url, requestOptions)

  const payload = await parseResponse(response)
  clearApiCache()
  return payload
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
