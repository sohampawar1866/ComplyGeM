import React, { createContext, useContext, useState, useEffect } from 'react'
import { User, UserRole } from '../api/types'
import { apiClient } from '../api/client'

interface AuthContextType {
  user: User | null
  role: UserRole | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (redirectUrl?: string) => void
  loginWithGoogle: (redirectUrl?: string) => void
  loginBidder: (credentials: { email: string; password: string }) => Promise<User>
  logout: () => Promise<void>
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
        setUser(currentUser)
      } catch {
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }
    initAuth()
  }, [])

  const loginWithGoogle = (redirectUrl?: string) => {
    apiClient.loginWithGoogle(redirectUrl)
  }

  const login = (redirectUrl?: string) => {
    loginWithGoogle(redirectUrl)
  }

  const loginBidder = async (credentials: { email: string; password: string }): Promise<User> => {
    setIsLoading(true)
    try {
      const loggedInUser = await apiClient.loginBidder(credentials)
      setUser(loggedInUser)
      return loggedInUser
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
        loginWithGoogle,
        loginBidder,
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
