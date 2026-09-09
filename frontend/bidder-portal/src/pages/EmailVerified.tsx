import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import { CheckCircle2, AlertTriangle, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react'

export const EmailVerified: React.FC = () => {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const verifiedParam = searchParams.get('verified')

  const [isLoading, setIsLoading] = useState(!!token)
  const [status, setStatus] = useState<'success' | 'already' | 'error'>(() => {
    if (verifiedParam === 'already') return 'already'
    if (verifiedParam === 'true') return 'success'
    return token ? 'success' : 'error'
  })
  const [message, setMessage] = useState<string>('')

  useEffect(() => {
    if (token) {
      const verify = async () => {
        setIsLoading(true)
        try {
          const res = await apiClient.verifyEmail(token)
          if (res.success) {
            setStatus('success')
            setMessage(res.message || 'Email verified successfully.')
          } else {
            setStatus('error')
            setMessage(res.message || 'Verification token is invalid or expired.')
          }
        } catch (err: any) {
          setStatus('error')
          setMessage(err.response?.data?.message || 'Verification failed. The link may have expired.')
        } finally {
          setIsLoading(false)
        }
      }
      verify()
    }
  }, [token])

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-subtle space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-cpcl-navy mx-auto" />
          <h2 className="text-xl font-bold text-cpcl-navy">Verifying Your Email Address...</h2>
          <p className="text-xs text-slate-500">Contacting Chennai Petroleum Corporation Limited authentication services.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-6 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-subtle space-y-5">
        {status === 'success' ? (
          <>
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-cpcl-navy tracking-tight">
              Email Verified Successfully
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {message || 'Your email address has been verified. You can now access CPCL e-Tendering services and submit bids.'}
            </p>
          </>
        ) : status === 'already' ? (
          <>
            <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-200">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-cpcl-navy tracking-tight">
              Already Verified
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              This verification link has already been used. Your bidder account is active and ready.
            </p>
          </>
        ) : (
          <>
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto border border-red-200">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-cpcl-navy tracking-tight">
              Verification Link Expired
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {message || 'The verification link provided is invalid or has expired. Please sign in or request a new link.'}
            </p>
          </>
        )}

        <div className="pt-4">
          <Link
            to="/auth"
            className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-full bg-cpcl-navy text-white text-xs font-semibold hover:bg-cpcl-navy-dark transition-all"
          >
            <span>Proceed to Sign In</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
