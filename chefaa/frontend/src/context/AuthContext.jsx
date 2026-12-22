import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { TOKEN_KEY } from '../api/client.js'
import { parseJwt } from '../utils/jwt.js'

const AuthContext = createContext(null)
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
export const ROLES = { Customer: 'Customer', Admin: 'Admin' }

function buildUser(token) {
  const data = token && parseJwt(token)
  if (!data || (data.exp && data.exp * 1000 <= Date.now())) return null
  return { role: data[ROLE_CLAIM] || data.role }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const user = useMemo(() => buildUser(token), [token])

  const login = useCallback((newToken) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
  }, [])
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
  }, [])

  useEffect(() => {
    window.addEventListener('auth:expired', logout)
    return () => window.removeEventListener('auth:expired', logout)
  }, [logout])

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
