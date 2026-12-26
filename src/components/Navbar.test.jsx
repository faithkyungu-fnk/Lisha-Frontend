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
  useCart: () => ({ cartCount: 0 }),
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

async function openAccount() {
  await userEvent.click(screen.getByRole('button', { name: 'Account' }))
}

describe('Navbar authentication state', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a checking status while restoring the session', async () => {
    renderNavbar({ loading: true })
    await openAccount()

    expect(screen.getByRole('status')).toHaveTextContent(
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
    await openAccount()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Account status unavailable'
    )
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign Up' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(retrySession).toHaveBeenCalledOnce()
  })

  it('shows account controls for a verified authenticated user', async () => {
    renderNavbar({
      user: { full_name: 'Test Customer' },
      isAuthenticated: true,
    })
    await openAccount()

    expect(screen.getByText('Test Customer')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
  })

  it('shows login and signup links for a verified signed-out user', async () => {
    renderNavbar()
    await openAccount()

    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign Up' })).toBeInTheDocument()
  })

  it('opens the mobile menu and closes it with Escape', async () => {
    const user = userEvent.setup()

    renderNavbar()

    const openButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    })

    expect(openButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(openButton)

    expect(
      screen.getByRole('button', { name: 'Close navigation menu' })
    ).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Escape}')

    expect(
      screen.getByRole('button', { name: 'Open navigation menu' })
    ).toHaveAttribute('aria-expanded', 'false')
  })
})
