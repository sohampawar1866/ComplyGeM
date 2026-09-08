import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Lock, ArrowRight, ShieldAlert, UserCheck } from 'lucide-react'

export const OfficerAuth: React.FC = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  
  const [email, setEmail] = useState('rajesh.kumar@cpcl.co.in')
  const [password, setPassword] = useState('••••••••')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await login('officer', { email, password })
      navigate('/')
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickLogin = async () => {
    setIsLoading(true)
    try {
      await login('officer', { email: 'rajesh.kumar@cpcl.co.in', password: 'password' })
      navigate('/')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col md:flex-row antialiased bg-[#f7f9fb] text-slate-900">
      {/* ------------------------------------------------------------- */}
      {/* LEFT PANEL: Enterprise Directorate Security Brand */}
      {/* ------------------------------------------------------------- */}
      <div className="relative w-full md:w-1/2 min-h-[460px] md:min-h-[calc(100vh-140px)] flex flex-col justify-between p-6 sm:p-10 lg:p-16 overflow-hidden bg-[#001428]">
        {/* Authentic Manali Refinery Background Image with Deep Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/banners/cpcl-achieving-goals.jpg"
            alt="CPCL Manali Complex"
            className="w-full h-full object-cover object-center filter brightness-75 contrast-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001428] via-[#001428]/95 to-[#001428]/80" />
        </div>

        {/* Top Branding Eyebrow */}
        <div className="relative z-10">
          <span className="font-mono text-xs uppercase tracking-widest text-[#de2d26] font-bold">
            CPCL Procurement &amp; Contracts Directorate
          </span>
        </div>

        {/* Hero Narrative Block */}
        <div className="relative z-10 max-w-md my-auto py-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Authorized Procurement Officer Console.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Supervise tender compliance evaluations, resolve GFR Rule 144(xi) land-border discrepancies, verify ICAI UDIN certificates, and execute formal qualification orders.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold font-mono text-white tracking-tight">SHA-256</p>
              <p className="text-xs text-slate-400 font-mono mt-0.5">Cryptographic Audit Trail</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-cpcl-saffron tracking-tight">100%</p>
              <p className="text-xs text-slate-400 font-mono mt-0.5">Deterministic Rules</p>
            </div>
          </div>
        </div>

        {/* Bottom Trust & Compliance Assurance */}
        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Restricted Sovereign CPSE Environment - IT Act 2000</span>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* RIGHT PANEL: Officer Authentication Studio */}
      {/* ------------------------------------------------------------- */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy-dark tracking-tight">
              Officer Single Sign-On
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Sign in with your CPCL employee credentials or official government SSO.
            </p>
          </div>

          {/* Restricted Access Alert Box */}
          <div className="bg-[#f0f5fa] border border-blue-100 rounded-2xl p-4 mb-6 flex gap-3.5 items-start">
            <ShieldAlert className="w-5 h-5 text-cpcl-navy mt-0.5 shrink-0" />
            <p className="text-xs text-slate-700 leading-relaxed font-sans">
              <strong className="text-cpcl-navy-dark font-semibold">Restricted System:</strong>{' '}
              This dashboard is restricted to authorized CPCL tender officers and evaluators. All interactions are digitally audited.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                Official CPCL Email ID
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="officer.name@cpcl.co.in"
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm font-sans text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all shadow-subtle"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold">
                  Password
                </label>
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
                <span>{isLoading ? 'Authenticating...' : 'Sign In to Officer Console'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Click Demo Login Pill for Officer */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleQuickLogin}
                className="w-full py-2.5 px-4 rounded-full border border-slate-200 text-xs font-mono font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
              >
                <UserCheck className="w-3.5 h-3.5 text-cpcl-navy" />
                <span>Demo Officer: Shri Rajesh Kumar (DGM - Contracts)</span>
              </button>
            </div>
          </form>

          {/* Security Note */}
          <div className="mt-12 text-center text-[11px] text-slate-400 font-mono">
            Ministry of Petroleum &amp; Natural Gas &bull; Chennai Petroleum Corporation Limited
          </div>
        </div>
      </div>
    </div>
  )
}
