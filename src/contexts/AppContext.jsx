import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getSession, logout as storeLogout, seedIfNeeded } from '../lib/store.js'

const AuthContext = createContext(null)
const ThemeContext = createContext(null)
const ToastContext = createContext(null)

export function useAuth() { return useContext(AuthContext) }
export function useTheme() { return useContext(ThemeContext) }
export function useToast() { return useContext(ToastContext) }

export function AppProvider({ children }) {
  const [session, setSession] = useState(() => { seedIfNeeded(); return getSession() })
  const [theme, setTheme] = useState(() => localStorage.getItem('nova-theme') || 'dark')
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('nova-theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])
  const notify = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((ts) => [...ts, { id, message, type }])
    setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 4200)
  }, [])
  const loginSession = useCallback((s) => setSession(s), [])
  const doLogout = useCallback(() => { storeLogout(); setSession(null) }, [])

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <AuthContext.Provider value={{ session, setSession: loginSession, logout: doLogout }}>
        <ToastContext.Provider value={{ notify, toasts }}>
          {children}
        </ToastContext.Provider>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  )
}
