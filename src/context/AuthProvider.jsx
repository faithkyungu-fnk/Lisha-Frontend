import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService'
import { ApiError, clearApiCache } from '../services/apiClient'
import { AuthContext } from './auth-context.js'

function isUnauthenticatedError(error) {
  return error instanceof ApiError && error.status === 401
}

function getSessionErrorMessage(error) {
  return (
    error.message ||
    'Could not verify your session. Please try again.'
  )
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionError, setSessionError] = useState('')

  const requestSequence = useRef(0)

  const verifySession = useCallback(async (showLoading = false) => {
    const requestId = ++requestSequence.current

    // A background refresh supersedes any pending loading verification.
    setLoading(showLoading)

    try {
      const currentUser = await getCurrentUser()

      if (requestId !== requestSequence.current) {
        return currentUser
      }

      setUser(currentUser)
      setSessionError('')

      return currentUser
    } catch (error) {
      if (requestId !== requestSequence.current) {
        throw error
      }

      if (isUnauthenticatedError(error)) {
        setUser(null)
        setSessionError('')
        return null
      }

      setSessionError(getSessionErrorMessage(error))
      throw error
    } finally {
      if (requestId === requestSequence.current) {
        setLoading(false)
      }
    }
  }, [])

  const refreshUser = useCallback(
    () => verifySession(),
    [verifySession]
  )

  useEffect(() => {
    const requestId = ++requestSequence.current

    async function restoreSession() {
      try {
        const currentUser = await getCurrentUser()

        if (requestId !== requestSequence.current) return

        setUser(currentUser)
        setSessionError('')
      } catch (error) {
        if (requestId !== requestSequence.current) return

        if (isUnauthenticatedError(error)) {
          setUser(null)
          setSessionError('')
        } else {
          setSessionError(getSessionErrorMessage(error))
        }
      } finally {
        if (requestId === requestSequence.current) {
          setLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      if (requestId === requestSequence.current) {
        requestSequence.current += 1
      }
    }
  }, [])

  const retrySession = useCallback(async () => {
    try {
      return await verifySession(true)
    } catch {
      return null
    }
  }, [verifySession])

  const login = useCallback(async (credentials) => {
    const authenticatedUser = await loginUser(credentials)

    // A successful login supersedes pending session verification.
    requestSequence.current += 1
    clearApiCache()

    setUser(authenticatedUser)
    setSessionError('')
    setLoading(false)

    return authenticatedUser
  }, [])

  const register = useCallback(
    async (userData) => registerUser(userData),
    []
  )

  const logout = useCallback(async () => {
    await logoutUser()

    // A failed logout must not invalidate a pending session check.
    requestSequence.current += 1
    clearApiCache()

    setUser(null)
    setSessionError('')
    setLoading(false)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      sessionError,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshUser,
      retrySession,
    }),
    [
      user,
      loading,
      sessionError,
      login,
      register,
      logout,
      refreshUser,
      retrySession,
    ]
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
