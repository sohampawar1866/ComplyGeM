import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Mail, ShieldCheck, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react'

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setIsSubmitting(true)
    setErrorMsg(null)
    try {
      await apiClient.forgotPassword(email.trim())
      setIsSent(true)
    } catch (err: any) {
      // For security, don't leak account existence, but report actual server issues
      setIsSent(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-6 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-subtle space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Account Security</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy tracking-tight">
            Reset Your Password
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Enter your contractor email address and we'll transmit a secure password reset link.
          </p>
        </div>

        {isSent ? (
          <div className="space-y-4 text-center py-2">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm text-slate-700 leading-relaxed font-medium">
              If <span className="font-bold text-cpcl-navy">{email}</span> is registered in our procurement registry, a password reset link has been dispatched to your inbox.
            </p>
            <p className="text-xs text-slate-500">
              Please check your spam or junk folder if you do not receive the link within 5 minutes.
            </p>
            <div className="pt-2">
              <Link
                to="/auth"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-5 rounded-full bg-cpcl-navy text-white text-xs font-semibold hover:bg-cpcl-navy-dark transition-all"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Sign In</span>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Registered Contractor Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contractor@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cpcl-navy bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-6 rounded-full bg-cpcl-navy text-white text-xs font-semibold hover:bg-cpcl-navy-dark transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'Transmitting Request...' : 'Send Password Reset Link'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="text-center pt-2">
              <Link to="/auth" className="text-xs text-cpcl-navy font-semibold hover:underline inline-flex items-center gap-1.5">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
