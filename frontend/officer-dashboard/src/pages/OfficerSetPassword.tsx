import React, { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Button } from '../components/common/Button'
import { ShieldCheck, Lock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react'

export const OfficerSetPassword: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!password) {
      setErrorMsg('Please provide a secure password.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.')
      return
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long with numbers and letters.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await apiClient.setOfficerPassword({
        password,
        confirmPassword,
        token: token || undefined,
      })

      if (res.success) {
        setIsSuccess(true)
      } else {
        setErrorMsg(res.message || 'Failed to update credentials. Please contact directorate admin.')
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network error encountered during password update.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-6 bg-cpcl-surface">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-card text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-cpcl-navy tracking-tight">
            Credentials Activated
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your officer account credentials have been securely registered. You may now access the CPCL Procurement Officer Cockpit.
          </p>
          <div className="pt-4">
            <Button
              variant="primary"
              size="md"
              onClick={() => navigate('/login')}
              className="w-full"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Proceed to Officer Sign In
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center p-6 bg-cpcl-surface">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-card space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Official CPCL Directorate Access</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy tracking-tight">
            Set Officer Password
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Configure authorization credentials for tender evaluation and statutory CVO verification.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              New Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cpcl-navy bg-white"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Minimum 8 characters with letters, numbers, and symbols.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Confirm Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cpcl-navy bg-white"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isSubmitting}
            className="w-full mt-2"
          >
            {isSubmitting ? 'Securing Credentials...' : 'Save & Initialize Account'}
          </Button>

          <div className="text-center pt-2">
            <Link to="/login" className="text-xs text-cpcl-navy font-semibold hover:underline">
              Return to Officer Sign In &rarr;
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
