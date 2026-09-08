import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Lock, ArrowRight, ShieldCheck, Mail, Sparkles, Building2 } from 'lucide-react'

export const OfficerAuth: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const destination = (location.state as any)?.from?.pathname || '/'

  // Login fields
  const [email, setEmail] = useState('rajesh.kumar@cpcl.co.in')
  const [password, setPassword] = useState('password')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg(null)
    try {
      await login('officer', { email, password })
      navigate(destination, { replace: true })
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Authentication failed. Please verify your credentials.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickLogin = async (officerEmail: string) => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      await login('officer', { email: officerEmail, password: 'password' })
      navigate(destination, { replace: true })
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || err?.message || 'Authentication failed. Ensure backend database is running.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col md:flex-row antialiased bg-[#f7f9fb] text-slate-900">
      {/* ------------------------------------------------------------- */}
      {/* LEFT PANEL: PSU Directorate Brand Studio */}
      {/* ------------------------------------------------------------- */}
      <div className="relative w-full md:w-1/2 min-h-[460px] md:min-h-[calc(100vh-140px)] flex flex-col justify-between p-6 sm:p-10 lg:p-16 overflow-hidden bg-cpcl-navy">
        {/* Authentic Manali Refinery Background Image with Deep Navy Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/banners/cpcl-business.jpg"
            alt="CPCL Petrochemical Infrastructure"
            className="w-full h-full object-cover object-center filter brightness-90 contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001428] via-[#001428]/85 to-[#001428]/70" />
        </div>

        {/* Top Branding Eyebrow */}
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-widest text-cpcl-saffron font-bold">
              Materials &amp; Contracts Directorate
            </span>
          </div>
        </div>

        {/* Hero Narrative Block */}
        <div className="relative z-10 max-w-md my-auto py-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Authorized Procurement Officer Console.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Access statutory verification queues, review OCR-extracted dossiers, and issue binding qualification decisions for CPCL tenders.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold font-mono text-white tracking-tight">Rule 144(xi)</p>
              <p className="text-xs text-slate-300 font-mono mt-0.5">Statutory Land Border Guard</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-cpcl-saffron tracking-tight">Class-I MII</p>
              <p className="text-xs text-slate-300 font-mono mt-0.5">50%+ Local Content Verification</p>
            </div>
          </div>
        </div>

        {/* Bottom Security Protocol */}
        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Internal Access Restricted to Designated CPCL Evaluation Officers</span>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* RIGHT PANEL: Officer Email/Password Authentication */}
      {/* ------------------------------------------------------------- */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-cpcl-navy text-xs font-semibold mb-3">
              <Building2 className="w-3.5 h-3.5 text-cpcl-navy" />
              <span>CPCL Officer Intranet Authentication</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy-dark tracking-tight">
              Officer Portal Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Sign in with your pre-provisioned CPCL officer intranet credentials.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Email / Password Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                Official CPCL Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@cpcl.co.in"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm font-sans text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all shadow-subtle"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm font-sans text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all shadow-subtle"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3.5 bg-cpcl-navy hover:bg-cpcl-navy-dark text-white rounded-full font-semibold text-sm transition-all shadow-subtle flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              <span>{isLoading ? 'Authenticating...' : 'Sign In to Officer Console'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Quick Demo Pre-Seeded Officer Personas */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold mb-3">
              Pre-Seeded Demo Officer Personas:
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleQuickLogin('rajesh.kumar@cpcl.co.in')}
                className="w-full flex items-center justify-between p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl text-left transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-cpcl-navy text-white flex items-center justify-center font-bold text-xs shrink-0">
                    RK
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cpcl-navy">Shri Rajesh Kumar</p>
                    <p className="text-[11px] text-slate-500 font-mono">DGM (Procurement) &bull; rajesh.kumar@cpcl.co.in</p>
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-cpcl-saffron group-hover:scale-110 transition-transform" />
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleQuickLogin('officer@cpcl.co.in')}
                className="w-full flex items-center justify-between p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl text-left transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#001428] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    RV
                  </div>
                  <div>
                    <p className="text-xs font-bold text-cpcl-navy">Shri R. Venkatraman</p>
                    <p className="text-[11px] text-slate-500 font-mono">Chief Manager &bull; officer@cpcl.co.in</p>
                  </div>
                </div>
                <Sparkles className="w-4 h-4 text-cpcl-saffron group-hover:scale-110 transition-transform" />
              </button>
            </div>
          </div>

          <div className="mt-8 pt-4 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>CPCL Manali Refinery</span>
            <span>Zero Officer Self-Registration</span>
          </div>
        </div>
      </div>
    </div>
  )
}
