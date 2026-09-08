import React, { createContext, useContext, useState, useEffect } from 'react'
import { User, UserRole } from '../api/types'
import { apiClient, DEMO_OFFICER, DEMO_BIDDER } from '../api/client'

interface AuthContextType {
  user: User | null
  role: UserRole | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (role: 'bidder' | 'officer', credentials: { email: string; password?: string }) => Promise<void>
  logout: () => Promise<void>
  switchDemoRole: (role: 'bidder' | 'officer') => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentUser = await apiClient.getCurrentUser()
        setUser(currentUser || DEMO_OFFICER) // default to Demo Officer for immediate full-featured preview
      } catch {
        setUser(DEMO_OFFICER)
      } finally {
        setIsLoading(false)
      }
    }
    initAuth()
  }, [])

  const login = async (role: 'bidder' | 'officer', credentials: { email: string; password?: string }) => {
    setIsLoading(true)
    try {
      const loggedInUser = await apiClient.login(role, credentials)
      setUser(loggedInUser)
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

  const switchDemoRole = (targetRole: 'bidder' | 'officer') => {
    const nextUser = targetRole === 'officer' ? DEMO_OFFICER : DEMO_BIDDER
    localStorage.setItem('complygem_user', JSON.stringify(nextUser))
    setUser(nextUser)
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
        switchDemoRole,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
