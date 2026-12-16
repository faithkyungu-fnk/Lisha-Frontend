import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService'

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
    expect(getCurrentUser).toHaveBeenCalledOnce()
  })

  it('starts unauthenticated when the backend reports an expired session', async () => {
    getCurrentUser.mockRejectedValue(
      new Error('Authentication required.')
    )

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('does not treat a network failure as a confirmed logout', async () => {
    const networkError = new Error('Could not connect to the server.')
    getCurrentUser.mockRejectedValue(networkError)

    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
    expect(consoleError).toHaveBeenCalled()

    consoleError.mockRestore()
  })

  it('updates authentication state after login', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    getCurrentUser.mockRejectedValue(
      new Error('Authentication required.')
    )

    // Start with a fresh unauthenticated provider.
    const { result: freshResult } = renderHook(
      () => useAuth(),
      { wrapper }
    )

    await waitFor(() => {
      expect(freshResult.current.loading).toBe(false)
    })

    await act(async () => {
      await freshResult.current.login({
        identifier: 'customer@example.com',
        password: 'correct-password',
      })
    })

    expect(loginUser).toHaveBeenCalledWith({
      identifier: 'customer@example.com',
      password: 'correct-password',
    })
    expect(freshResult.current.user).toEqual(user)
    expect(freshResult.current.isAuthenticated).toBe(true)
  })

  it('does not authenticate when login fails', async () => {
    getCurrentUser.mockRejectedValue(
      new Error('Authentication required.')
    )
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
})
