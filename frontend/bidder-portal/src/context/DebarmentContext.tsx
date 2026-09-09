import React, { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

interface DebarmentRecordType {
  _id: string
  vendorGstin: string
  vendorName: string
  debarmentCode: string
  gfrRuleCitation: string
  reason: string
  durationMonths: number
  effectiveFrom: string
  effectiveUntil: string
  status: string
  issuedByName?: string
  decreeDocumentUrl?: string
}

interface ShowCauseType {
  _id: string
  vendorName: string
  vendorGstin: string
  status: string
  showCauseDetails: {
    noticeText: string
    issuedAt: string
    responseDeadline: string
    bidderResponseText?: string
    bidderResponseAt?: string
    evidenceDocs?: string[]
  }
}

interface DebarmentContextType {
  isDebarred: boolean
  debarmentRecord: DebarmentRecordType | null
  showCauseNotices: ShowCauseType[]
  loading: boolean
  checkStatus: (gstin?: string) => Promise<void>
  submitShowCauseResponse: (id: string, responseText: string, evidenceDocs?: string[]) => Promise<void>
  demoSimulateDebarment: (gstin: string) => Promise<void>
}

const DebarmentContext = createContext<DebarmentContextType | undefined>(undefined)

export const DebarmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth()
  const [isDebarred, setIsDebarred] = useState<boolean>(false)
  const [debarmentRecord, setDebarmentRecord] = useState<DebarmentRecordType | null>(null)
  const [showCauseNotices, setShowCauseNotices] = useState<ShowCauseType[]>([])
  const [loading, setLoading] = useState<boolean>(false)

  const checkStatus = async (gstin?: string) => {
    const targetGstin = gstin || user?.gstin || '27AABCU9603R1ZM' // Fallback to demo debarred GSTIN for testing if needed
    if (!targetGstin) return

    setLoading(true)
    try {
      const response = await fetch(
        `http://localhost:8000/api/v1/vigilance/debarment-status/${targetGstin}`
      )
      const data = await response.json()
      if (data.success && data.data) {
        setIsDebarred(!!data.data.isDebarred)
        setDebarmentRecord(data.data.debarmentRecord || null)
        setShowCauseNotices(data.data.showCauseNotices || [])
      }
    } catch (err) {
      console.warn('Debarment status check failed:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkStatus()
  }, [user?.gstin])

  const demoSimulateDebarment = async (gstin: string) => {
    await checkStatus(gstin)
  }

  const submitShowCauseResponse = async (id: string, responseText: string, evidenceDocs?: string[]) => {
    const response = await fetch(
      `http://localhost:8000/api/v1/vigilance/escalations/${id}/respond-show-cause`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          responseText,
          evidenceDocs: evidenceDocs || [],
        }),
      }
    )

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.message || 'Failed to submit Show Cause response')
    }

    await checkStatus()
  }

  return (
    <DebarmentContext.Provider
      value={{
        isDebarred,
        debarmentRecord,
        showCauseNotices,
        loading,
        checkStatus,
        submitShowCauseResponse,
        demoSimulateDebarment,
      }}
    >
      {children}
    </DebarmentContext.Provider>
  )
}

export const useDebarment = () => {
  const context = useContext(DebarmentContext)
  if (!context) {
    throw new Error('useDebarment must be used within a DebarmentProvider')
  }
  return context
}
