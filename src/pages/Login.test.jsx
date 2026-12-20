import { vi, describe, it, expect, beforeEach } from 'vitest'
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react'
import {
  MemoryRouter,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'

import Login from './Login'
import { useAuth } from '../context/AuthContext'

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}))

function Destination() {
  const location = useLocation()

  return (
    <h1 data-testid="destination">
      {location.pathname}
      {location.search}
      {location.hash}
    </h1>
  )
}

function renderLogin({ from } = {}) {
  const login = vi.fn().mockResolvedValue({
    id: 1,
    role: 'customer',
  })

  useAuth.mockReturnValue({ login })

  render(
    <MemoryRouter
      initialEntries={[
        {
          pathname: '/login',
          state: from ? { from } : null,
        },
      ]}
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Destination />} />
      </Routes>
    </MemoryRouter>
  )

  fireEvent.change(
    screen.getByLabelText(/email address or phone number/i),
    {
      target: { value: 'user@example.com' },
    }
  )

  fireEvent.change(screen.getByLabelText(/password/i), {
    target: { value: 'correct-password' },
  })

  return { login }
}

async function submitLogin(login, user) {
  login.mockResolvedValueOnce(user)

  fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

  await waitFor(() => {
    expect(login).toHaveBeenCalledWith({
      identifier: 'user@example.com',
      password: 'correct-password',
    })
  })
}

describe('Login role-based redirects', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects customers to the shop by default', async () => {
    const { login } = renderLogin()

    await submitLogin(login, { role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/shop')
  })

  it('returns customers to their requested destination', async () => {
    const { login } = renderLogin({
      from: { pathname: '/cart', search: '?item=123' },
    })

    await submitLogin(login, { role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/cart?item=123')
  })

  it('preserves query strings and hashes in the requested destination', async () => {
    const { login } = renderLogin({
      from: {
        pathname: '/shop/42',
        search: '?variant=large',
        hash: '#reviews',
      },
    })

    await submitLogin(login, { role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/shop/42?variant=large#reviews')
  })

  it('redirects staff to the staff portal', async () => {
    const { login } = renderLogin()

    await submitLogin(login, { role: 'staff' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/staff')
  })

  it('redirects administrators to the admin portal', async () => {
    const { login } = renderLogin()

    await submitLogin(login, { role: 'admin' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/admin')
  })

  it('allows administrators to return to a requested admin destination', async () => {
    const { login } = renderLogin({
      from: {
        pathname: '/admin/products',
        search: '?page=2',
        hash: '#inventory',
      },
    })

    await submitLogin(login, { role: 'admin' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/admin/products?page=2#inventory')
  })

  it('does not send staff to a requested admin destination', async () => {
    const { login } = renderLogin({
      from: { pathname: '/admin' },
    })

    await submitLogin(login, { role: 'staff' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/staff')
  })

  it('does not treat administrator-like prefixes as admin routes', async () => {
    const { login } = renderLogin({
      from: { pathname: '/administrator' },
    })

    await submitLogin(login, { role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/administrator')
  })

  it('does not allow staff to return to an admin-like prefix', async () => {
    const { login } = renderLogin({
      from: { pathname: '/admin-malicious' },
    })

    await submitLogin(login, { role: 'staff' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/staff')
  })

  it('asks the user to sign in when they come from the settings page', async () => {
    renderLogin({ from: { pathname: '/settings' } })

    expect(
      screen.getByText('Please sign in to open Settings.')
    ).toBeInTheDocument()
  })

  it('returns customers to the settings page after sign in', async () => {
    const { login } = renderLogin({
      from: { pathname: '/settings' },
    })

    await submitLogin(login, { role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/settings')
  })

  it('does not return customers to login or signup pages', async () => {
    const { login } = renderLogin({
      from: { pathname: '/signup' },
    })

    await submitLogin(login, { role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/shop')
  })
})

describe('Login form behaviour', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows an error when authentication fails', async () => {
    const { login } = renderLogin()

    login.mockRejectedValueOnce(new Error('Invalid credentials.'))

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Invalid credentials.')

    expect(screen.getByRole('button', { name: /sign in/i }))
      .toBeEnabled()
  })

  it('disables the submit button while authentication is pending', async () => {
    let resolveLogin

    const { login } = renderLogin()

    login.mockImplementationOnce(
      () => new Promise((resolve) => {
        resolveLogin = resolve
      })
    )

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(
      await screen.findByRole('button', { name: /signing in/i })
    ).toBeDisabled()

    resolveLogin({ id: 1, role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/shop')
  })

  it('prevents duplicate submissions while authentication is pending', async () => {
    let resolveLogin

    const { login } = renderLogin()

    login.mockImplementationOnce(
      () => new Promise((resolve) => {
        resolveLogin = resolve
      })
    )

    const submitButton = screen.getByRole('button', { name: /sign in/i })
    const form = submitButton.closest('form')

    fireEvent.submit(form)
    fireEvent.submit(form)

    expect(login).toHaveBeenCalledTimes(1)

    resolveLogin({ id: 1, role: 'customer' })

    expect(await screen.findByTestId('destination'))
      .toHaveTextContent('/shop')
  })
})
