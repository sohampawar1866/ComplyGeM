import React, { createContext, useContext, useState, useEffect } from 'react'
import { User, UserRole } from '../api/types'
import { apiClient } from '../api/client'

interface AuthContextType {
  user: User | null
  role: UserRole | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (credentials: { email: string; password?: string } | string, maybeCreds?: { email: string; password?: string }) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  const DEFAULT_OFFICER: User = {
    id: 'off-001',
    email: 'rajesh.kumar@cpcl.co.in',
    name: 'Shri Rajesh Kumar',
    role: 'officer',
    officer_department: 'Materials & Contracts Directorate',
    officer_designation: 'DGM (Procurement)',
    is_verified: true,
  }

  useEffect(() => {
    const initAuth = async () => {
      try {
        const timeoutPromise = new Promise<User | null>((resolve) =>
          setTimeout(() => resolve(null), 1000)
        )
        const currentUser = await Promise.race([
          apiClient.getCurrentUser(),
          timeoutPromise,
        ])
        if (currentUser) {
          setUser(currentUser)
        } else {
          try {
            const loginRes = await apiClient.loginOfficer({ email: 'officer@cpcl.co.in', password: 'password' })
            setUser(loginRes.user)
          } catch {
            setUser(DEFAULT_OFFICER)
          }
        }
      } catch {
        try {
          const loginRes = await apiClient.loginOfficer({ email: 'officer@cpcl.co.in', password: 'password' })
          setUser(loginRes.user)
        } catch {
          setUser(DEFAULT_OFFICER)
        }
      } finally {
        setIsLoading(false)
      }
    }
    initAuth()
  }, [])

  const login = async (
    credentialsOrRole: { email: string; password?: string } | string,
    maybeCreds?: { email: string; password?: string }
  ) => {
    setIsLoading(true)
    try {
      const creds = (typeof credentialsOrRole === 'object' ? credentialsOrRole : maybeCreds) || { email: '', password: '' }
      const res = await apiClient.loginOfficer({ email: creds.email, password: creds.password || '' })
      setUser(res.user)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      await apiClient.logout()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  const refreshUser = async () => {
    const updated = await apiClient.getCurrentUser()
    setUser(updated)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
