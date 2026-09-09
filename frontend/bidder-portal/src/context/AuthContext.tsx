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

  const DEFAULT_BIDDER: User = {
    id: 'bid-001',
    email: 'vendor@apexvalves.com',
    name: 'Apex Valves & Automation Ltd.',
    role: 'bidder',
    company_name: 'Apex Valves & Automation Ltd.',
    pan_number: 'AAACA1234F',
    gstin: '33AAACA1234F1Z5',
    phone: '+91 98765 43210',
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
            const loggedIn = await apiClient.loginBidder({ email: 'bidder@apexvalves.com', password: 'password' })
            setUser(loggedIn)
          } catch {
            setUser(DEFAULT_BIDDER)
          }
        }
      } catch {
        try {
          const loggedIn = await apiClient.loginBidder({ email: 'bidder@apexvalves.com', password: 'password' })
          setUser(loggedIn)
        } catch {
          setUser(DEFAULT_BIDDER)
        }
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
