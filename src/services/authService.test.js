import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('./apiClient', () => ({
  apiRequest: vi.fn(),
  unwrapData: vi.fn((payload) => payload?.data ?? payload),
}))

import { apiRequest } from './apiClient'
import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
} from './authService'

afterEach(() => {
  vi.clearAllMocks()
})

describe('authService', () => {
  describe('registerUser', () => {
    it('sends registration details using the backend field names', async () => {
      const user = {
        id: 1,
        full_name: 'Test Customer',
        email: 'customer@example.com',
        phone: '+254712345678',
        role: 'customer',
      }

      apiRequest.mockResolvedValue({
        message: 'Account created successfully.',
        data: user,
      })

      await expect(
        registerUser({
          fullName: 'Test Customer',
          email: 'customer@example.com',
          phone: '+254712345678',
          password: 'correct-horse-battery-staple',
        })
      ).resolves.toEqual(user)

      expect(apiRequest).toHaveBeenCalledWith('/auth/register', {
        method: 'POST',
        body: {
          full_name: 'Test Customer',
          email: 'customer@example.com',
          phone: '+254712345678',
          password: 'correct-horse-battery-staple',
        },
      })
    })

    it('sends null for optional email and phone fields', async () => {
      apiRequest.mockResolvedValue({
        data: { id: 2, full_name: 'Phone Customer' },
      })

      await registerUser({
        fullName: 'Phone Customer',
        email: '',
        phone: '',
        password: 'correct-horse-battery-staple',
      })

      expect(apiRequest).toHaveBeenCalledWith('/auth/register', {
        method: 'POST',
        body: {
          full_name: 'Phone Customer',
          email: null,
          phone: null,
          password: 'correct-horse-battery-staple',
        },
      })
    })

    it('propagates registration errors', async () => {
      apiRequest.mockRejectedValue(
        new Error('An account with this email already exists.')
      )

      await expect(
        registerUser({
          fullName: 'Test Customer',
          email: 'customer@example.com',
          phone: '',
          password: 'correct-horse-battery-staple',
        })
      ).rejects.toThrow(
        'An account with this email already exists.'
      )
    })
  })

  describe('loginUser', () => {
    it('sends an email identifier and password', async () => {
      const user = {
        id: 1,
        email: 'customer@example.com',
        role: 'customer',
      }

      apiRequest.mockResolvedValue({ data: user })

      await expect(
        loginUser({
          identifier: ' customer@example.com ',
          password: 'correct-horse-battery-staple',
        })
      ).resolves.toEqual(user)

      expect(apiRequest).toHaveBeenCalledWith('/auth/login', {
        method: 'POST',
        body: {
          identifier: 'customer@example.com',
          password: 'correct-horse-battery-staple',
        },
      })
    })

    it('supports phone-number login', async () => {
      apiRequest.mockResolvedValue({
        data: { id: 2, phone: '+254712345678' },
      })

      await loginUser({
        identifier: '+254712345678',
        password: 'correct-horse-battery-staple',
      })

      expect(apiRequest).toHaveBeenCalledWith('/auth/login', {
        method: 'POST',
        body: {
          identifier: '+254712345678',
          password: 'correct-horse-battery-staple',
        },
      })
    })

    it('propagates invalid credential errors', async () => {
      apiRequest.mockRejectedValue(
        new Error('Invalid credentials.')
      )

      await expect(
        loginUser({
          identifier: 'customer@example.com',
          password: 'incorrect-password',
        })
      ).rejects.toThrow('Invalid credentials.')
    })
  })

  describe('getCurrentUser', () => {
    it('retrieves and unwraps the authenticated user', async () => {
      const user = {
        id: 1,
        full_name: 'Test Customer',
        role: 'customer',
        is_active: true,
      }

      apiRequest.mockResolvedValue({ data: user })

      await expect(getCurrentUser()).resolves.toEqual(user)

      expect(apiRequest).toHaveBeenCalledWith('/auth/me')
    })

    it('propagates authentication errors', async () => {
      apiRequest.mockRejectedValue(
        new Error('Authentication required.')
      )

      await expect(getCurrentUser()).rejects.toThrow(
        'Authentication required.'
      )
    })
  })

  describe('logoutUser', () => {
    it('sends a POST request to the logout endpoint', async () => {
      const response = {
        message: 'Logout successful.',
      }

      apiRequest.mockResolvedValue(response)

      await expect(logoutUser()).resolves.toEqual(response)

      expect(apiRequest).toHaveBeenCalledWith('/auth/logout', {
        method: 'POST',
      })
    })

    it('propagates logout errors', async () => {
      apiRequest.mockRejectedValue(
        new Error('CSRF token validation failed.')
      )

      await expect(logoutUser()).rejects.toThrow(
        'CSRF token validation failed.'
      )
    })
  })
})
