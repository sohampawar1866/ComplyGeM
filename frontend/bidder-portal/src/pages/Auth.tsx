import React, { useState } from 'react'
import { useNavigate, Link, useSearchParams, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Lock, ArrowRight, Sparkles, CheckCircle2, Info } from 'lucide-react'

export const Auth: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const verified = searchParams.get('verified')
  const { login } = useAuth()
  const destination = (location.state as any)?.from?.pathname || '/my-bids'
  
  const [email, setEmail] = useState('bidder@apexvalves.com')
  const [password, setPassword] = useState('••••••••')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await login('bidder', { email, password })
      navigate(destination, { replace: true })
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickLogin = async () => {
    setIsLoading(true)
    try {
      await login('bidder', { email: 'bidder@apexvalves.com', password: 'password' })
      navigate(destination, { replace: true })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col md:flex-row antialiased bg-[#f7f9fb] text-slate-900">
      {/* ------------------------------------------------------------- */}
      {/* LEFT PANEL: Brand & Editorial (Split Studio) */}
      {/* ------------------------------------------------------------- */}
      <div className="relative w-full md:w-1/2 min-h-[460px] md:min-h-[calc(100vh-140px)] flex flex-col justify-between p-6 sm:p-10 lg:p-16 overflow-hidden bg-cpcl-navy">
        {/* Authentic Manali Refinery Background Image with Deep Navy Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/banners/cpcl-achieving-goals.jpg"
            alt="CPCL Refinery Landscape"
            className="w-full h-full object-cover object-center filter brightness-90 contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001428] via-[#001428]/85 to-[#001428]/70" />
        </div>

        {/* Top Branding Eyebrow */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-widest text-cpcl-saffron font-bold">
              Contractor &amp; Vendor Portal
            </span>
          </div>
        </div>

        {/* Hero Narrative Block */}
        <div className="relative z-10 max-w-md my-auto py-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Transparent e-Bidding for CPCL Procurements.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Submit your technical bids, verify statutory eligibility upfront, and track evaluation milestones with zero administrative delay.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold font-mono text-white tracking-tight">100%</p>
              <p className="text-xs text-slate-300 font-mono mt-0.5">Paperless Filing</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-cpcl-saffron tracking-tight">MSME</p>
              <p className="text-xs text-slate-300 font-mono mt-0.5">Purchase Preference</p>
            </div>
          </div>
        </div>

        {/* Bottom Trust & Compliance Assurance */}
        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Encrypted Submission Gateway - GeM Standard</span>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* RIGHT PANEL: Bidder Authentication Studio */}
      {/* ------------------------------------------------------------- */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy-dark tracking-tight">
              Sign In to Your Bidder Account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Access active tender opportunities, submit proposals, and monitor compliance status.
            </p>
          </div>

          {verified === 'true' && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-emerald-900">Email Successfully Verified!</p>
                <p className="text-xs text-emerald-700 mt-0.5">Your vendor account is active. Please sign in below.</p>
              </div>
            </div>
          )}
          {verified === 'already' && (
            <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-blue-900">Account Already Verified</p>
                <p className="text-xs text-blue-700 mt-0.5">Your email was previously verified. You can sign in directly.</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                Registered Vendor Email / GeM ID
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vendor@company.com"
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm font-sans text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all shadow-subtle"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold">
                  Password
                </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-cpcl-navy hover:underline font-medium"
                  >
                    Forgot password?
                  </Link>
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm font-sans text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all shadow-subtle"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-cpcl-navy text-white text-sm font-semibold py-3.5 px-6 rounded-full hover:bg-cpcl-navy-light transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 cursor-pointer"
              >
                <span>{isLoading ? 'Signing In...' : 'Sign In to Bidder Console'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Click Demo Login Pill */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleQuickLogin}
                className="w-full py-2.5 px-4 rounded-full border border-slate-200 text-xs font-mono font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#de2d26]" />
                <span>Demo Persona: Vikram Shenoy (APEX Valves)</span>
              </button>
            </div>

            <div className="text-center pt-2">
              <Link
                to="/register"
                className="text-xs text-cpcl-navy font-medium hover:underline"
              >
                New vendor on GeM? Create account
              </Link>
            </div>
          </form>

          {/* Security Note */}
          <div className="mt-12 text-center text-[11px] text-slate-400 font-mono">
            Government e-Marketplace (GeM) &bull; Chennai Petroleum Corporation Limited
          </div>
        </div>
      </div>
    </div>
  )
}
