/**
 * AuthContext.jsx  –  Auth context for frontend-only simulation.
 *
 * Identical API to the JWT version so zero component changes needed.
 * On mount, restores session from localStorage if pz_refresh exists.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api, {
  getRefresh, setRefresh, clearRefresh,
  getUser, setUser, clearUser,
  setAccessToken, clearAccessToken,
} from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUserState] = useState(() => getUser())
  const [loading, setLoading]   = useState(!!getRefresh())

  // Restore session on mount
  useEffect(() => {
    if (!getRefresh()) { setLoading(false); return }
    api.me()
      .then(u => { setUserState(u); setAccessToken('sim-access-' + u.username) })
      .catch(() => { clearRefresh(); clearUser(); clearAccessToken(); setUserState(null) })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const data = await api.login(credentials)
    setAccessToken(data.access)
    setRefresh(data.refresh)
    setUser(data.user)
    setUserState(data.user)
    return data
  }, [])

  const register = useCallback(async (payload) => {
    const data = await api.register(payload)
    setAccessToken(data.access)
    setRefresh(data.refresh)
    setUser(data.user)
    setUserState(data.user)
    return data
  }, [])

  const logout = useCallback(async () => {
    await api.logout()
    clearRefresh(); clearUser(); clearAccessToken()
    setUserState(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
