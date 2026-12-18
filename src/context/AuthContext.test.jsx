import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService'
import { ApiError } from '../services/apiClient'

import { AuthProvider, useAuth } from './AuthContext'

vi.mock('../services/authService', () => ({
  getCurrentUser: vi.fn(),
  loginUser: vi.fn(),
  logoutUser: vi.fn(),
  registerUser: vi.fn(),
}))

const user = {
  id: 1,
  full_name: 'Test Customer',
  email: 'customer@example.com',
  phone: '+254712345678',
  role: 'customer',
  is_active: true,
}

const unauthenticatedError = () =>
  new ApiError('Authentication required.', { status: 401 })


function deferred() {
  let resolve
  let reject

  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })

  return { promise, resolve, reject }
}

function wrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getCurrentUser.mockResolvedValue(user)
    loginUser.mockResolvedValue(user)
    registerUser.mockResolvedValue(user)
    logoutUser.mockResolvedValue({
      message: 'Logout successful.',
    })
  })

  it('restores an existing authenticated session', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(result.current.loading).toBe(true)

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('')
    expect(getCurrentUser).toHaveBeenCalledOnce()
  })

  it('starts unauthenticated when the backend returns HTTP 401', async () => {
    getCurrentUser.mockRejectedValue(unauthenticatedError())

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.sessionError).toBe('')
  })

  it('exposes a recoverable error when session restoration fails', async () => {
    getCurrentUser.mockRejectedValue(
      new ApiError('Could not connect to the server.')
    )

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.sessionError).toBe(
      'Could not connect to the server.'
    )
  })

  it('retains the previously authenticated user when session verification fails', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    getCurrentUser.mockRejectedValue(
      new ApiError('Server unavailable.')
    )

    await act(async () => {
      await expect(result.current.refreshUser()).rejects.toThrow(
        'Server unavailable.'
      )
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('Server unavailable.')
  })

  it('clears the previous user when refresh confirms HTTP 401', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    getCurrentUser.mockRejectedValue(unauthenticatedError())

    await act(async () => {
      await expect(result.current.refreshUser()).resolves.toBeNull()
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.sessionError).toBe('')
  })

  it('restores the session successfully when retry succeeds', async () => {
    getCurrentUser.mockRejectedValue(
      new ApiError('Could not connect to the server.')
    )

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.sessionError).toBeTruthy()
    })

    getCurrentUser.mockResolvedValue(user)

    await act(async () => {
      await expect(result.current.retrySession()).resolves.toEqual(user)
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('')
    expect(getCurrentUser).toHaveBeenCalledTimes(2)
  })

  it('keeps the session error when retry fails', async () => {
    getCurrentUser.mockRejectedValue(
      new ApiError('Server unavailable.')
    )

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.sessionError).toBe('Server unavailable.')
    })

    await act(async () => {
      await expect(result.current.retrySession()).resolves.toBeNull()
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.user).toBeNull()
    expect(result.current.sessionError).toBe('Server unavailable.')
  })

  it('clears the session error when retry confirms HTTP 401', async () => {
    getCurrentUser.mockRejectedValue(
      new ApiError('Server unavailable.')
    )

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.sessionError).toBeTruthy()
    })

    getCurrentUser.mockRejectedValue(unauthenticatedError())

    await act(async () => {
      await expect(result.current.retrySession()).resolves.toBeNull()
    })

    expect(result.current.loading).toBe(false)
    expect(result.current.user).toBeNull()
    expect(result.current.sessionError).toBe('')
  })

  it('updates authentication state after login', async () => {
    getCurrentUser.mockRejectedValue(unauthenticatedError())

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    const credentials = {
      identifier: 'customer@example.com',
      password: 'correct-password',
    }

    await act(async () => {
      await result.current.login(credentials)
    })

    expect(loginUser).toHaveBeenCalledWith(credentials)
    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('')
  })

  it('does not authenticate when login fails', async () => {
    getCurrentUser.mockRejectedValue(unauthenticatedError())
    loginUser.mockRejectedValue(new Error('Invalid credentials.'))

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    await expect(
      act(async () => {
        await result.current.login({
          identifier: 'customer@example.com',
          password: 'wrong-password',
        })
      })
    ).rejects.toThrow('Invalid credentials.')

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('delegates registration to the authentication service', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    const registrationData = {
      fullName: 'New Customer',
      email: 'new@example.com',
      phone: '+254712345678',
      password: 'correct-horse-battery',
    }

    await act(async () => {
      await result.current.register(registrationData)
    })

    expect(registerUser).toHaveBeenCalledWith(registrationData)
  })

  it('clears authentication state after successful logout', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    await act(async () => {
      await result.current.logout()
    })

    expect(logoutUser).toHaveBeenCalledOnce()
    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('preserves authentication state when logout fails', async () => {
    logoutUser.mockRejectedValue(new Error('Server unavailable.'))

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    await expect(
      act(async () => {
        await result.current.logout()
      })
    ).rejects.toThrow('Server unavailable.')

    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
  })

  it('does not let a stale initial 401 overwrite a successful login', async () => {
    const initialRequest = deferred()
    getCurrentUser.mockReturnValueOnce(initialRequest.promise)

    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.login({
        identifier: 'customer@example.com',
        password: 'correct-password',
      })
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.loading).toBe(false)

    await act(async () => {
      initialRequest.reject(unauthenticatedError())
      await initialRequest.promise.catch(() => {})
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('')
    expect(result.current.loading).toBe(false)
  })

  it('does not let a stale initial response restore a user after logout', async () => {
    const initialRequest = deferred()
    getCurrentUser.mockReturnValueOnce(initialRequest.promise)

    const { result } = renderHook(() => useAuth(), { wrapper })

    await act(async () => {
      await result.current.logout()
    })

    expect(result.current.user).toBeNull()
    expect(result.current.loading).toBe(false)

    await act(async () => {
      initialRequest.resolve(user)
      await initialRequest.promise
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.loading).toBe(false)
  })

  it('does not let an older retry overwrite a newer retry result', async () => {
    getCurrentUser.mockRejectedValue(
      new ApiError('Server unavailable.')
    )

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.sessionError).toBe('Server unavailable.')
    })

    const olderRequest = deferred()
    const newerRequest = deferred()

    getCurrentUser
      .mockImplementationOnce(() => olderRequest.promise)
      .mockImplementationOnce(() => newerRequest.promise)

    let olderRetry
    let newerRetry

    act(() => {
      olderRetry = result.current.retrySession()
    })

    act(() => {
      newerRetry = result.current.retrySession()
    })

    expect(result.current.loading).toBe(true)

    await act(async () => {
      newerRequest.resolve(user)
      await newerRetry
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.sessionError).toBe('')
    expect(result.current.loading).toBe(false)

    await act(async () => {
      olderRequest.reject(unauthenticatedError())
      await olderRetry
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('')
    expect(result.current.loading).toBe(false)
  })


  it('releases loading when a background refresh supersedes a retry', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true)
    })

    const retryRequest = deferred()
    const refreshRequest = deferred()

    getCurrentUser
      .mockImplementationOnce(() => retryRequest.promise)
      .mockImplementationOnce(() => refreshRequest.promise)

    let retryPromise
    let refreshPromise

    act(() => {
      retryPromise = result.current.retrySession()
    })

    expect(result.current.loading).toBe(true)

    act(() => {
      refreshPromise = result.current.refreshUser()
    })

    expect(result.current.loading).toBe(false)

    await act(async () => {
      refreshRequest.resolve(user)
      await refreshPromise
    })

    await act(async () => {
      retryRequest.reject(unauthenticatedError())
      await retryPromise
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('')
    expect(result.current.loading).toBe(false)
  })

  it('releases initial loading when a background refresh supersedes restoration', async () => {
    const initialRequest = deferred()
    const refreshRequest = deferred()

    getCurrentUser.mockReturnValueOnce(initialRequest.promise)

    const { result } = renderHook(() => useAuth(), { wrapper })

    expect(result.current.loading).toBe(true)

    getCurrentUser.mockReturnValueOnce(refreshRequest.promise)

    let refreshPromise

    act(() => {
      refreshPromise = result.current.refreshUser()
    })

    expect(result.current.loading).toBe(false)

    await act(async () => {
      refreshRequest.resolve(user)
      await refreshPromise
    })

    await act(async () => {
      initialRequest.reject(unauthenticatedError())
      await initialRequest.promise.catch(() => {})
    })

    expect(result.current.user).toEqual(user)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.sessionError).toBe('')
    expect(result.current.loading).toBe(false)
  })

})
