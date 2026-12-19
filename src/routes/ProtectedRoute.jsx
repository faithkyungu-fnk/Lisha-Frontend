import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'

function getRoleHomePath(role) {
  switch (role) {
    case 'admin':
      return '/admin'
    case 'staff':
      return '/staff'
    case 'customer':
    default:
      return '/shop'
  }
}

export default function ProtectedRoute({ allowedRoles, children }) {
  const {
    user,
    loading,
    sessionError,
    retrySession,
  } = useAuth()

  const location = useLocation()

  if (loading) {
    return (
      <main className="route-loading" aria-live="polite">
        <p>Restoring your session...</p>
      </main>
    )
  }

  if (sessionError) {
    return (
      <main className="route-loading" aria-labelledby="session-error-title">
        <h1 id="session-error-title">Unable to verify your session</h1>
        <p role="alert">{sessionError}</p>
        <button type="button" onClick={retrySession}>
          Retry
        </button>
      </main>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={getRoleHomePath(user.role)}
        replace
      />
    )
  }

  return children
}
