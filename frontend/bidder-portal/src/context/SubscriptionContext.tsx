import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'

export interface Subscription {
  id: string
  tier: 'FREE_GOV' | 'BUSINESS' | 'ENTERPRISE'
  monthlyBidLimit: number
  bidsUsedThisMonth: number
  status: 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'PAST_DUE'
  billingCycle: 'MONTHLY' | 'ANNUAL'
  currentPeriodStart?: string
  currentPeriodEnd?: string
  validUntil?: string
  autoRenew?: boolean
  features?: string[]
}

export interface Invoice {
  id: string
  receiptNumber: string
  orderId: string
  paymentId: string
  tier: 'FREE_GOV' | 'BUSINESS' | 'ENTERPRISE'
  billingCycle: 'MONTHLY' | 'ANNUAL'
  amount: number
  currency: string
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED'
  paymentMethod: string
  gstin: string
  baseAmount: number
  cgst: number
  sgst: number
  igst: number
  sacCode: string
  invoicePdfUrl?: string
  createdAt: string
}

interface SubscriptionContextType {
  subscription: Subscription | null
  invoices: Invoice[]
  isLoading: boolean
  error: string | null
  usagePercentage: number
  fetchSubscription: () => Promise<void>
  fetchInvoices: () => Promise<void>
  createRazorpayOrder: (tier: 'BUSINESS' | 'ENTERPRISE', billingCycle: 'MONTHLY' | 'ANNUAL') => Promise<any>
  verifyPayment: (paymentData: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; tier: string; billingCycle: string }) => Promise<boolean>
  mockUpgradePlan: (tier: 'FREE_GOV' | 'BUSINESS' | 'ENTERPRISE', billingCycle: 'MONTHLY' | 'ANNUAL') => Promise<boolean>
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined)

const API_BASE = '/api/v1/payments'

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // Default fallback subscription if unauthenticated or offline
  const defaultSub: Subscription = {
    id: 'sub_default',
    tier: 'FREE_GOV',
    monthlyBidLimit: 3,
    bidsUsedThisMonth: 1,
    status: 'ACTIVE',
    billingCycle: 'MONTHLY',
    validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    features: ['3 Bids / Month', 'Basic Document Validation', 'Standard Processing Queue']
  }

  const fetchSubscription = useCallback(async () => {
    if (!isAuthenticated) {
      setSubscription(defaultSub)
      return
    }
    try {
      setIsLoading(true)
      const token = localStorage.getItem('cpcl_token')
      const res = await fetch(`${API_BASE}/my-subscription`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.ok) {
        const json = await res.json()
        setSubscription(json.data)
      } else {
        setSubscription(defaultSub)
      }
    } catch (err) {
      console.warn('Could not fetch subscription from API, using fallback default:', err)
      setSubscription(defaultSub)
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  const fetchInvoices = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const token = localStorage.getItem('cpcl_token')
      const res = await fetch(`${API_BASE}/invoices`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.ok) {
        const json = await res.json()
        setInvoices(json.data || [])
      }
    } catch (err) {
      console.warn('Could not fetch invoices:', err)
    }
  }, [isAuthenticated])

  useEffect(() => {
    fetchSubscription()
    fetchInvoices()
  }, [fetchSubscription, fetchInvoices])

  const createRazorpayOrder = async (tier: 'BUSINESS' | 'ENTERPRISE', billingCycle: 'MONTHLY' | 'ANNUAL') => {
    const token = localStorage.getItem('cpcl_token')
    const res = await fetch(`${API_BASE}/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ tier, billingCycle })
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.message || 'Failed to create order')
    return json.data
  }

  const verifyPayment = async (paymentData: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; tier: string; billingCycle: string }) => {
    const token = localStorage.getItem('cpcl_token')
    const res = await fetch(`${API_BASE}/verify-payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(paymentData)
    })
    const json = await res.json()
    if (res.ok && json.success) {
      await fetchSubscription()
      await fetchInvoices()
      return true
    }
    throw new Error(json.message || 'Payment verification failed')
  }

  const mockUpgradePlan = async (tier: 'FREE_GOV' | 'BUSINESS' | 'ENTERPRISE', billingCycle: 'MONTHLY' | 'ANNUAL') => {
    setIsLoading(true)
    try {
      const limitMap = { FREE_GOV: 3, BUSINESS: 25, ENTERPRISE: 9999 }
      const newSub: Subscription = {
        id: `sub_${Date.now()}`,
        tier,
        monthlyBidLimit: limitMap[tier],
        bidsUsedThisMonth: subscription?.bidsUsedThisMonth || 0,
        status: 'ACTIVE',
        billingCycle,
        validUntil: new Date(Date.now() + (billingCycle === 'ANNUAL' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString()
      }
      setSubscription(newSub)

      // Add mock invoice
      const priceMap = {
        FREE_GOV: 0,
        BUSINESS: billingCycle === 'ANNUAL' ? 47990 : 4999,
        ENTERPRISE: billingCycle === 'ANNUAL' ? 143990 : 14999
      }
      const amount = priceMap[tier]
      if (amount > 0) {
        const baseAmount = Math.round((amount / 1.18) * 100) / 100
        const cgst = Math.round((baseAmount * 0.09) * 100) / 100
        const sgst = Math.round((baseAmount * 0.09) * 100) / 100
        const mockInvoice: Invoice = {
          id: `inv_${Date.now()}`,
          receiptNumber: `CPCL/GST/2026-${Math.floor(1000 + Math.random() * 9000)}`,
          orderId: `order_mock_${Date.now()}`,
          paymentId: `pay_mock_${Date.now()}`,
          tier,
          billingCycle,
          amount,
          currency: 'INR',
          status: 'SUCCESS',
          paymentMethod: 'UPI / Razorpay Simulator',
          gstin: '33AAACC1234F1Z9',
          baseAmount,
          cgst,
          sgst,
          igst: 0,
          sacCode: '998313',
          createdAt: new Date().toISOString()
        }
        setInvoices(prev => [mockInvoice, ...prev])
      }
      return true
    } catch (err) {
      console.error('Mock upgrade error:', err)
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const limit = subscription?.monthlyBidLimit || 3
  const used = subscription?.bidsUsedThisMonth || 0
  const usagePercentage = Math.min(100, Math.round((used / limit) * 100))

  return (
    <SubscriptionContext.Provider value={{
      subscription,
      invoices,
      isLoading,
      error,
      usagePercentage,
      fetchSubscription,
      fetchInvoices,
      createRazorpayOrder,
      verifyPayment,
      mockUpgradePlan
    }}>
      {children}
    </SubscriptionContext.Provider>
  )
}

export const useSubscription = () => {
  const context = useContext(SubscriptionContext)
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider')
  }
  return context
}
