import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

import ForgotPassword from './ForgotPassword'
import ResetPassword from './ResetPassword'
import * as authService from '../services/authService'

vi.mock('../services/authService', () => ({
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
}))

describe('Password reset flow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('submits a forgot-password request with generic anti-enumeration feedback', async () => {
    const user = userEvent.setup()
    authService.requestPasswordReset.mockResolvedValueOnce({ message: 'Sent' })

    render(
      <MemoryRouter initialEntries={['/forgot-password']}>
        <Routes>
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Routes>
      </MemoryRouter>
    )

    await user.type(screen.getByLabelText('Email address'), 'farmer@example.com')
    await user.click(screen.getByRole('button', { name: 'Send Reset Link' }))

    expect(authService.requestPasswordReset).toHaveBeenCalledWith('farmer@example.com')
    expect(await screen.findByRole('status')).toHaveTextContent(
      'If an account exists for farmer@example.com, we have sent a password reset link'
    )
  })

  it('loads /reset-password with token from URL (simulating page refresh) and updates password', async () => {
    const user = userEvent.setup()
    authService.resetPassword.mockResolvedValueOnce({ message: 'Updated' })

    render(
      <MemoryRouter initialEntries={['/reset-password?token=valid-token-123456']}>
        <Routes>
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </MemoryRouter>
    )

    await user.type(screen.getByLabelText('New password'), 'NewStrongPassword123!')
    await user.type(screen.getByLabelText('Confirm new password'), 'NewStrongPassword123!')
    await user.click(screen.getByRole('button', { name: 'Update Password' }))

    expect(authService.resetPassword).toHaveBeenCalledWith({
      token: 'valid-token-123456',
      password: 'NewStrongPassword123!',
    })
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Your password has been updated successfully.'
    )
  })

  it('shows an error if /reset-password is opened without a token', () => {
    render(
      <MemoryRouter initialEntries={['/reset-password']}>
        <Routes>
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
      </MemoryRouter>
    )

    expect(screen.getByRole('alert')).toHaveTextContent(
      'This password reset link is incomplete or invalid.'
    )
  })
})
