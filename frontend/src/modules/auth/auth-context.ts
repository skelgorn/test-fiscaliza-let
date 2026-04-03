import { createContext, useContext } from 'react'
import type { LoginFormValues } from '../../types/api'

export interface AuthContextValue {
  accessToken: string | null
  isAuthenticated: boolean
  isBooting: boolean
  login: (values: LoginFormValues) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.')
  }
  return context
}
