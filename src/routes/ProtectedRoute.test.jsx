import { vi, describe, it, expect, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'

import ProtectedRoute from './ProtectedRoute'
import { useAuth } from '../context/AuthContext'

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

function LocationDisplay() {
  const location = useLocation()

  return (
    <div>
      <span data-testid="pathname">{location.pathname}</span>
      <span data-testid="requested-path">
        {location.state?.from?.pathname || ''}
      </span>
    </div>
  )
}

function renderProtectedRoute({
  user = null,
  loading = false,
  sessionError = '',
  retrySession = vi.fn(),
  allowedRoles = ['admin'],
  initialPath = '/admin',
} = {}) {
  useAuth.mockReturnValue({
    user,
    loading,
    sessionError,
    retrySession,
  })

  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <h1>Admin Dashboard</h1>
            </ProtectedRoute>
          }
        />
        <Route
          path="/staff"
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <h1>Staff Portal</h1>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LocationDisplay />} />
        <Route path="/shop" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a loading state while restoring the session', () => {
    renderProtectedRoute({ loading: true })

    expect(screen.getByText('Restoring your session...')).toBeInTheDocument()
    expect(screen.queryByText('Admin Dashboard')).not.toBeInTheDocument()
  })

  it('shows a recoverable session error instead of redirecting to login', () => {
    renderProtectedRoute({
      sessionError: 'Could not connect to the server.',
    })

    expect(
      screen.getByRole('heading', { name: 'Unable to verify your session' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Could not connect to the server.')
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
    expect(screen.queryByText('Admin Dashboard')).not.toBeInTheDocument()
    expect(screen.queryByTestId('pathname')).not.toBeInTheDocument()
  })

  it('retries session verification when the retry button is clicked', () => {
    const retrySession = vi.fn()

    renderProtectedRoute({
      sessionError: 'Server unavailable.',
      retrySession,
    })

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

    expect(retrySession).toHaveBeenCalledOnce()
  })

  it('redirects unauthenticated users to login and preserves the requested path', () => {
    renderProtectedRoute()

    expect(screen.getByTestId('pathname')).toHaveTextContent('/login')
    expect(screen.getByTestId('requested-path')).toHaveTextContent('/admin')
  })

  it('redirects customers away from the admin portal', () => {
    renderProtectedRoute({
      user: { id: 1, role: 'customer' },
    })

    expect(screen.getByTestId('pathname')).toHaveTextContent('/shop')
  })

  it('redirects staff away from the admin portal to the staff portal', () => {
    renderProtectedRoute({
      user: { id: 2, role: 'staff' },
    })

    expect(screen.getByRole('heading', { name: 'Staff Portal' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Admin Dashboard' })).not.toBeInTheDocument()
  })

  it('allows administrators into the admin portal', () => {
    renderProtectedRoute({
      user: { id: 3, role: 'admin' },
    })

    expect(screen.getByRole('heading', { name: 'Admin Dashboard' })).toBeInTheDocument()
  })

  it('allows staff into the staff portal', () => {
    renderProtectedRoute({
      user: { id: 2, role: 'staff' },
      initialPath: '/staff',
    })

    expect(screen.getByRole('heading', { name: 'Staff Portal' })).toBeInTheDocument()
  })

  it('allows administrators into the staff portal', () => {
    renderProtectedRoute({
      user: { id: 3, role: 'admin' },
      initialPath: '/staff',
    })

    expect(screen.getByRole('heading', { name: 'Staff Portal' })).toBeInTheDocument()
  })
})
