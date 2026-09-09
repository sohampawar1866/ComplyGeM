import React, { useState } from 'react'
import { Link, useSearchParams, useParams, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Lock, ShieldCheck, CheckCircle2, ArrowRight, AlertTriangle } from 'lucide-react'

export const ResetPassword: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { token: paramToken } = useParams<{ token?: string }>()
  
  const token = paramToken || searchParams.get('token') || ''
  const email = searchParams.get('email') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!token) {
      setErrorMsg('Invalid or missing password reset token.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await apiClient.resetPassword({
        token,
        email: email || undefined,
        password,
        confirmPassword,
      })
      if (res.success || res.status === 'success') {
        setIsSuccess(true)
      } else {
        setErrorMsg(res.message || 'Password reset failed. The token may be expired.')
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Password reset failed. Please request a new link.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-subtle space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-cpcl-navy tracking-tight">
            Password Reset Complete
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your security credentials have been updated. You can now sign in with your new password.
          </p>
          <div className="pt-4">
            <Link
              to="/auth"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-full bg-cpcl-navy text-white text-xs font-semibold hover:bg-cpcl-navy-dark transition-all"
            >
              <span>Sign In with New Password</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-6 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-subtle space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Official Credential Reset</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy tracking-tight">
            Set New Password
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create a secure password for your CPCL e-Tendering bidder account.
          </p>
        </div>

        {!token && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>Missing reset token. Please ensure you clicked the full link sent to your email inbox.</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              New Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cpcl-navy bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Confirm New Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cpcl-navy bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !token}
            className="w-full py-3 px-6 rounded-full bg-cpcl-navy text-white text-xs font-semibold hover:bg-cpcl-navy-dark transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
          >
            {isSubmitting ? 'Updating Password...' : 'Save New Password & Continue'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="pt-3 text-center">
          <Link to="/auth" className="text-xs text-cpcl-navy font-semibold hover:underline">
            Return to Sign In &rarr;
          </Link>
        </div>
      </div>
    </div>
  )
}
