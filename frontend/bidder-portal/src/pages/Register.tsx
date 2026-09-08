import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock, Building2, Mail, ArrowRight, CheckCircle } from 'lucide-react'
import { apiClient } from '../api/client'

export const Register: React.FC = () => {
  const navigate = useNavigate()

  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setIsLoading(true)
    try {
      const result = await apiClient.register({ companyName, email, password, confirmPassword })
      if (result.success) {
        setSuccess(true)
      } else {
        setError(result.message)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col md:flex-row antialiased bg-[#f7f9fb] text-slate-900">
      {/* LEFT PANEL */}
      <div className="relative w-full md:w-1/2 min-h-[320px] md:min-h-[calc(100vh-140px)] flex flex-col justify-between p-6 sm:p-10 lg:p-16 overflow-hidden bg-cpcl-navy">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/banners/cpcl-achieving-goals.jpg"
            alt="CPCL Refinery"
            className="w-full h-full object-cover filter brightness-90 contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001428] via-[#001428]/85 to-[#001428]/70" />
        </div>

        <div className="relative z-10">
          <span className="font-mono text-xs uppercase tracking-widest text-cpcl-saffron font-bold">
            Contractor &amp; Vendor Portal
          </span>
        </div>

        <div className="relative z-10 max-w-md my-auto py-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Join CPCL's Verified Vendor Network.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Register your company to access active tender opportunities, submit proposals, and receive real-time evaluation updates.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-300">
            {['Free to register', 'Guided document submission', 'MSME purchase preference available', 'GeM Rule 144(xi) compliant process'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Encrypted Submission Gateway - GeM Standard</span>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          {success ? (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-extrabold text-cpcl-navy tracking-tight mb-2">Check Your Email</h1>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                We've sent a verification link to <strong>{email}</strong>. Click the link in your email to activate your account, then sign in.
              </p>
              <button
                onClick={() => navigate('/auth')}
                className="bg-cpcl-navy text-white text-sm font-semibold py-3 px-8 rounded-full hover:opacity-90 transition-opacity"
              >
                Go to Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy tracking-tight">
                  Create Your Vendor Account
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-2">
                  Register your company to participate in CPCL tender opportunities.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="companyName" className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Registered Company Name
                  </label>
                  <div className="relative">
                    <input
                      id="companyName"
                      type="text"
                      required
                      value={companyName}
                      onChange={e => setCompanyName(e.target.value)}
                      placeholder="e.g. Apex Piping &amp; Valves India Pvt Ltd"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all"
                    />
                    <Building2 className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Company Email Address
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

                <div>
                  <label htmlFor="password" className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all"
                    />
                    <Lock className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                {error && (
                  <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-cpcl-navy text-white text-sm font-semibold py-3.5 px-6 rounded-full hover:bg-cpcl-navy-light transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 cursor-pointer"
                  >
                    <span>{isLoading ? 'Creating Account...' : 'Create Vendor Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-center pt-2">
                  <Link to="/auth" className="text-xs text-cpcl-navy font-medium hover:underline">
                    Already registered? Sign in
                  </Link>
                </div>
              </form>

              <div className="mt-10 text-center text-[11px] text-slate-400 font-mono">
                Government e-Marketplace (GeM) &bull; Chennai Petroleum Corporation Limited
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
