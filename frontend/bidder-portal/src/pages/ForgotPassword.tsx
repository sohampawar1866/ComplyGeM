import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { apiClient } from '../api/client'

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await apiClient.forgotPassword(email)
    } finally {
      setIsLoading(false)
      setSubmitted(true)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#f7f9fb] px-4">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-sm">
          {submitted ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-7 h-7 text-emerald-500" />
              </div>
              <h1 className="text-xl font-extrabold text-cpcl-navy tracking-tight mb-3">
                Reset Link Sent
              </h1>
              <p className="text-sm text-slate-500 leading-relaxed mb-6">
                If an account exists for <strong>{email}</strong>, a password reset link has been sent to that inbox. Check your email and follow the instructions.
              </p>
              <p className="text-xs text-slate-400 mb-6">
                Didn't receive it? Check your spam folder, or wait a few minutes and try again.
              </p>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 text-sm text-cpcl-navy font-semibold hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-7">
                <h1 className="text-2xl font-extrabold text-cpcl-navy tracking-tight mb-2">
                  Forgot Your Password?
                </h1>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Enter your registered email address and we'll send you a link to reset your password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="tenders@yourcompany.com"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-cpcl-navy text-white text-sm font-semibold py-3.5 px-6 rounded-full hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isLoading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                </div>

                <div className="text-center pt-1">
                  <Link to="/auth" className="inline-flex items-center gap-1.5 text-xs text-cpcl-navy font-medium hover:underline">
                    <ArrowLeft className="w-3 h-3" />
                    Back to Sign In
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>

        <div className="mt-6 text-center text-[11px] text-slate-400 font-mono">
          Government e-Marketplace (GeM) &bull; Chennai Petroleum Corporation Limited
        </div>
      </div>
    </div>
  )
}
