import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, ArrowRight, CheckCircle, ShieldCheck } from 'lucide-react'
import { apiClient } from '../api/client'
import { Button } from '../components/common/Button'

export const OfficerSetPassword: React.FC = () => {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters for officer accounts.')
      return
    }

    setIsLoading(true)
    try {
      const result = await apiClient.setOfficerPassword({ password, confirmPassword })
      if (result.success) {
        setSuccess(true)
        setTimeout(() => navigate('/'), 2000)
      } else {
        setError(result.message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-cpcl-surface px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-elevated">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-full bg-cpcl-navy text-white flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-cpcl-saffron" />
            </div>
            <span className="text-xs font-mono uppercase tracking-widest text-slate-500 font-semibold">
              Officer Security Gateway
            </span>
          </div>

          {success ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-cpcl-navy">Password Configured</h2>
              <p className="text-sm text-slate-500 mt-2">
                Your credentials have been securely stored. Redirecting to officer cockpit...
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold text-cpcl-navy tracking-tight mb-2">
                Set Officer Password
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mb-6 leading-relaxed">
                Configure your confidential master credentials for supervisory authorization and qualification signing.
              </p>

              {error && (
                <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 mb-4">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    New Master Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all font-mono"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all font-mono"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isLoading}
                    className="w-full py-3.5"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    {isLoading ? 'Saving...' : 'Activate Officer Account'}
                  </Button>
                </div>
              </form>
            </>
          )}

          <div className="mt-8 pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400 font-mono">
            Ministry of Petroleum &amp; Natural Gas &bull; Government of India
          </div>
        </div>
      </div>
    </div>
  )
}
