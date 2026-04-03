import {
  startTransition,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { loginRequest, logoutRequest } from '../../lib/api'
import { clearTokens, getStoredAccessToken, getStoredRefreshToken, storeTokens } from '../../lib/tokenStorage'
import type { LoginFormValues } from '../../types/api'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isBooting, setIsBooting] = useState(true)

  useEffect(() => {
    const storedAccessToken = getStoredAccessToken()
    const storedRefreshToken = getStoredRefreshToken()

    startTransition(() => {
      if (storedAccessToken && storedRefreshToken) {
        setAccessToken(storedAccessToken)
      }
      setIsBooting(false)
    })
  }, [])

  useEffect(() => {
    function handleAuthExpired() {
      setAccessToken(null)
      setIsBooting(false)
    }

    window.addEventListener('auth:expired', handleAuthExpired)
    return () => window.removeEventListener('auth:expired', handleAuthExpired)
  }, [])

  async function login(values: LoginFormValues) {
    const tokens = await loginRequest(values)
    storeTokens(tokens.access_token, tokens.refresh_token)
    setAccessToken(tokens.access_token)
  }

  async function logout() {
    try {
      await logoutRequest()
    } catch {
      // O logout deve continuar limpando o estado local mesmo se o backend recusar.
    } finally {
      clearTokens()
      setAccessToken(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        isAuthenticated: Boolean(accessToken),
        isBooting,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
