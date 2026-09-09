import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { api } from '../api/client'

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

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth()
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // Default fallback subscription if unauthenticated or offline
  const defaultSub: Subscription = {
    id: 'sub_default',
    tier: 'FREE_GOV',
    monthlyBidLimit: 3,
    bidsUsedThisMonth: 0,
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
      const res = await api.get('/payments/my-subscription')
      if (res.data?.success && res.data?.data) {
        setSubscription(res.data.data)
      } else {
        setSubscription(defaultSub)
      }
    } catch (err) {
      console.warn('Could not fetch subscription from API:', err)
      setSubscription(defaultSub)
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated])

  const fetchInvoices = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const res = await api.get('/payments/invoices')
      if (res.data?.success && res.data?.data) {
        setInvoices(res.data.data || [])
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
    const res = await api.post('/payments/create-order', { tier, billingCycle })
    if (!res.data?.success) throw new Error(res.data?.message || 'Failed to create order')
    return res.data.data
  }

  const verifyPayment = async (paymentData: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; tier: string; billingCycle: string }) => {
    const res = await api.post('/payments/verify-payment', paymentData)
    if (res.data?.success) {
      await fetchSubscription()
      await fetchInvoices()
      return true
    }
    throw new Error(res.data?.message || 'Payment verification failed')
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

      // Add invoice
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
          receiptNumber: `INV-${Date.now().toString().slice(-6)}`,
          orderId: `order_${Date.now()}`,
          paymentId: `pay_${Date.now()}`,
          tier,
          billingCycle,
          amount,
          currency: 'INR',
          status: 'SUCCESS',
          paymentMethod: 'UPI / NetBanking',
          gstin: user?.gstin || '',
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
      console.error('Upgrade error:', err)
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
