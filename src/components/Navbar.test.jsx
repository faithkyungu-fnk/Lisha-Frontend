import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

import Navbar from './Navbar'
import { useAuth } from '../context/AuthContext'

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../context/useCart', () => ({
  useCart: () => ({ cartCount: 2 }),
}))

function renderNavbar(authOverrides = {}) {
  const auth = {
    user: null,
    loading: false,
    sessionError: '',
    retrySession: vi.fn(),
    isAuthenticated: false,
    logout: vi.fn(),
    ...authOverrides,
  }

  useAuth.mockReturnValue(auth)

  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>
  )

  return auth
}

describe('Navbar authentication state', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a checking status while restoring the session', () => {
    renderNavbar({ loading: true })

    expect(screen.getByRole('status', { hidden: true })).toHaveTextContent(
      'Checking session...'
    )
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign Up' })).not.toBeInTheDocument()
  })

  it('shows a retry action instead of login links when session verification fails', async () => {
    const user = userEvent.setup()
    const retrySession = vi.fn()

    renderNavbar({
      sessionError: 'Could not connect to the server.',
      retrySession,
    })

    expect(screen.getByRole('status', { hidden: true })).toHaveTextContent(
      'Account status unavailable'
    )
    expect(screen.getByRole('button', { name: 'Retry', hidden: true })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign Up' })).not.toBeInTheDocument()

    await user.click(screen.getByLabelText('Account'))
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(retrySession).toHaveBeenCalledOnce()
  })

  it('shows account controls for a verified authenticated user', () => {
    renderNavbar({
      user: { full_name: 'Test Customer' },
      isAuthenticated: true,
    })

    expect(screen.getByText('Test Customer')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Logout', hidden: true })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
  })

  it('shows login and signup links for a verified signed-out user', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: 'Login', hidden: true })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign Up', hidden: true })).toBeInTheDocument()
  })

  it('links the cart with its item count', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: 'Cart, 2 items' })).toHaveAttribute('href', '/cart')
  })
})
