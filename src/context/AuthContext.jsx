import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/authService'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token   = localStorage.getItem('token')
    const stored  = localStorage.getItem('user')
    if (token && stored) {
      try { setUser(JSON.parse(stored)) } catch { localStorage.clear() }
    }
    setLoading(false)
  }, [])

  const persist = useCallback(data => {
    localStorage.setItem('token', data.accessToken)
    localStorage.setItem('user',  JSON.stringify(data))
    setUser(data)
  }, [])

  const login    = useCallback(async creds => { const d = await authService.login(creds);    persist(d); return d }, [persist])
  const register = useCallback(async creds => { const d = await authService.register(creds); persist(d); return d }, [persist])
  const logout   = useCallback(() => { localStorage.clear(); setUser(null) }, [])

  return (
    <Ctx.Provider value={{ user, loading, login, register, logout,
      isAdmin: user?.role === 'ROLE_ADMIN',
      isUser:  user?.role === 'ROLE_USER' }}>
      {children}
    </Ctx.Provider>
  )
}
export const useAuth = () => useContext(Ctx)
