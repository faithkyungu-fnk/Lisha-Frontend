import { afterEach, describe, expect, it, vi } from 'vitest'

import { apiRequest, unwrapData } from './apiClient'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000/api'
).replace(/\/+$/, '')

function mockResponse({
  status = 200,
  payload = {},
  jsonError = null,
} = {}) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: jsonError
      ? vi.fn().mockRejectedValue(jsonError)
      : vi.fn().mockResolvedValue(payload),
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('apiClient', () => {
  it('returns parsed data for a successful GET request', async () => {
    const payload = { data: [{ id: 1, name: 'Hybrid Maize Seeds' }] }
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ payload })
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/products')).resolves.toEqual(payload)

    expect(fetchMock).toHaveBeenCalledOnce()
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API_BASE_URL}/products`
    )
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: 'GET',
      credentials: 'include',
    })
  })

  it('returns null for a successful 204 response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ status: 204 })
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/auth/logout')).resolves.toBeNull()
  })

  it('preserves HTTP status and structured backend error details', async () => {
    const payload = {
      error: 'Stock reservation has expired.',
      code: 'RESERVATION_EXPIRED',
      details: { order_number: 'LIS-ABC123' },
    }

    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ status: 409, payload })
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/checkout')).rejects.toMatchObject({
      message: 'Stock reservation has expired.',
      status: 409,
      code: 'RESERVATION_EXPIRED',
      payload,
    })
  })

  it('uses the HTTP status when the backend provides no error message', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ status: 503, payload: {} })
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/products')).rejects.toMatchObject({
      message: 'Request failed with status 503.',
      status: 503,
    })
  })

  it('reports invalid JSON responses with their HTTP status', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({
        status: 502,
        jsonError: new SyntaxError('Unexpected token'),
      })
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/products')).rejects.toMatchObject({
      message: 'The server returned an invalid response.',
      status: 502,
    })
  })

  it('reports network failures without inventing an HTTP status', async () => {
    const fetchMock = vi.fn().mockRejectedValue(
      new TypeError('Failed to fetch')
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(apiRequest('/products')).rejects.toMatchObject({
      message: 'Could not connect to the server. Check your internet connection and try again.',
      status: null,
    })
  })

  it('fetches a CSRF token before sending an unsafe request', async () => {
    const csrfResponse = mockResponse({
      payload: { csrf_token: 'test-csrf-token' },
    })
    const postResponse = mockResponse({
      status: 201,
      payload: { data: { id: 1 } },
    })

    const fetchMock = vi.fn()
      .mockResolvedValueOnce(csrfResponse)
      .mockResolvedValueOnce(postResponse)

    vi.stubGlobal('fetch', fetchMock)

    await expect(
      apiRequest('/checkout', {
        method: 'POST',
        headers: { 'Idempotency-Key': 'checkout-reference-12345' },
        body: { fulfillment_method: 'PICKUP' },
      })
    ).resolves.toEqual({ data: { id: 1 } })

    expect(fetchMock).toHaveBeenCalledTimes(2)

    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API_BASE_URL}/auth/csrf`
    )

    expect(fetchMock.mock.calls[1][0]).toBe(
      `${API_BASE_URL}/checkout`
    )

    const requestOptions = fetchMock.mock.calls[1][1]

    expect(requestOptions.method).toBe('POST')
    expect(requestOptions.credentials).toBe('include')
    expect(requestOptions.headers.get('X-CSRFToken')).toBe(
      'test-csrf-token'
    )
    expect(requestOptions.headers.get('Idempotency-Key')).toBe(
      'checkout-reference-12345'
    )
    expect(requestOptions.headers.get('Content-Type')).toBe(
      'application/json'
    )
    expect(requestOptions.body).toBe(
      JSON.stringify({ fulfillment_method: 'PICKUP' })
    )
  })

  it('shares one pending CSRF request across concurrent mutations', async () => {
    let resolveCsrf

    const csrfPromise = new Promise((resolve) => {
      resolveCsrf = resolve
    })

    const fetchMock = vi.fn((url) => {
      if (url === `${API_BASE_URL}/auth/csrf`) {
        return csrfPromise
      }

      return Promise.resolve(
        mockResponse({
          status: 201,
          payload: { data: { created: true } },
        })
      )
    })

    vi.stubGlobal('fetch', fetchMock)

    const firstRequest = apiRequest('/checkout', {
      method: 'POST',
      body: { fulfillment_method: 'PICKUP' },
    })

    const secondRequest = apiRequest('/auth/logout', {
      method: 'POST',
      body: { reason: 'user_requested' },
    })

    expect(fetchMock).toHaveBeenCalledOnce()
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API_BASE_URL}/auth/csrf`
    )

    resolveCsrf(
      mockResponse({
        payload: { csrf_token: 'shared-csrf-token' },
      })
    )

    await expect(
      Promise.all([firstRequest, secondRequest])
    ).resolves.toEqual([
      { data: { created: true } },
      { data: { created: true } },
    ])

    expect(fetchMock).toHaveBeenCalledTimes(3)

    const checkoutOptions = fetchMock.mock.calls[1][1]
    const logoutOptions = fetchMock.mock.calls[2][1]

    expect(fetchMock.mock.calls[1][0]).toBe(
      `${API_BASE_URL}/checkout`
    )
    expect(fetchMock.mock.calls[2][0]).toBe(
      `${API_BASE_URL}/auth/logout`
    )

    expect(checkoutOptions.headers.get('X-CSRFToken')).toBe(
      'shared-csrf-token'
    )
    expect(logoutOptions.headers.get('X-CSRFToken')).toBe(
      'shared-csrf-token'
    )

    expect(checkoutOptions.body).toBe(
      JSON.stringify({ fulfillment_method: 'PICKUP' })
    )
    expect(logoutOptions.body).toBe(
      JSON.stringify({ reason: 'user_requested' })
    )
  })

  it('retries CSRF acquisition after a failed token request', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(
        mockResponse({
          payload: { csrf_token: 'retry-csrf-token' },
        })
      )
      .mockResolvedValueOnce(
        mockResponse({
          status: 201,
          payload: { data: { id: 1 } },
        })
      )

    vi.stubGlobal('fetch', fetchMock)

    await expect(
      apiRequest('/checkout', {
        method: 'POST',
        body: { fulfillment_method: 'PICKUP' },
      })
    ).rejects.toMatchObject({
      message: 'Could not connect to the server. Check your internet connection and try again.',
      status: null,
    })

    await expect(
      apiRequest('/checkout', {
        method: 'POST',
        body: { fulfillment_method: 'PICKUP' },
      })
    ).resolves.toEqual({ data: { id: 1 } })

    expect(fetchMock).toHaveBeenCalledTimes(3)
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API_BASE_URL}/auth/csrf`
    )
    expect(fetchMock.mock.calls[1][0]).toBe(
      `${API_BASE_URL}/auth/csrf`
    )
    expect(fetchMock.mock.calls[2][0]).toBe(
      `${API_BASE_URL}/checkout`
    )
    expect(
      fetchMock.mock.calls[2][1].headers.get('X-CSRFToken')
    ).toBe('retry-csrf-token')
  })

  it('unwraps a data envelope without changing an unwrapped payload', () => {
    const data = [{ id: 1 }]

    expect(unwrapData({ data })).toBe(data)
    expect(unwrapData(data)).toBe(data)
    expect(unwrapData(null)).toBeNull()
  })
})
