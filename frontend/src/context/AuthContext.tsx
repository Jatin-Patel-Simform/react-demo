import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { authService } from '../services/authService'
import type { LoginInput, User } from '../types'

export interface AuthContextValue {
  user: User | null
  loading: boolean // true while we ask the API "is my cookie still valid?"
  login: (input: LoginInput) => Promise<void>
  logout: () => Promise<void>
}

// 1) Create the context. 2) A Provider component holds the state. 3) A small hook reads it.
// Context is used because the signed-in user is needed by many unrelated components.
export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Runs once when the app loads: ask the API who we are (the auth cookie is sent automatically).
  useEffect(() => {
    authService
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(input: LoginInput) {
    setUser(await authService.login(input))
  }

  async function logout() {
    await authService.logout()
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
