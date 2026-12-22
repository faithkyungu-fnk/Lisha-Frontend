import { apiRequest, unwrapData } from './apiClient'

export async function registerUser(userData) {
  const payload = await apiRequest('/auth/register', {
    method: 'POST',
    body: {
      full_name: userData.fullName,
      email: userData.email || null,
      phone: userData.phone || null,
      password: userData.password,
    },
  })

  return unwrapData(payload)
}

export async function loginUser({ identifier, password }) {
  const payload = await apiRequest('/auth/login', {
    method: 'POST',
    body: {
      identifier: identifier.trim(),
      password,
    },
  })

  return unwrapData(payload)
}

export async function getCurrentUser() {
  const payload = await apiRequest('/auth/me')
  return unwrapData(payload)
}

export async function logoutUser() {
  return apiRequest('/auth/logout', {
    method: 'POST',
  })
}

export async function requestPasswordReset(email) {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: {
      email: String(email || '').trim().toLowerCase(),
    },
  })
}

export async function resetPassword({ token, password }) {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    body: {
      token: String(token || '').trim(),
      password,
    },
  })
}
