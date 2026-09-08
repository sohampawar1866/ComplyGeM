import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react'

export const Auth: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { loginWithGoogle, loginWithGoogleDemo } = useAuth()
  const destination = (location.state as any)?.from?.pathname || '/dashboard'
  
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleGoogleLogin = () => {
    loginWithGoogle()
  }

  const handleDemoGoogleLogin = async () => {
    setIsLoading(true)
    setErrorMsg(null)
    try {
      await loginWithGoogleDemo()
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
              Contractor &amp; Bidder Portal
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
      {/* RIGHT PANEL: Bidder Google OAuth Studio */}
      {/* ------------------------------------------------------------- */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Google Single Sign-On (SSO)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy-dark tracking-tight">
              Sign In with Google
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              All contractor and bidder accounts are authenticated directly through official Google OAuth 2.0.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Google OAuth Action Area */}
          <div className="space-y-4">
            {/* Primary Google Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-all shadow-subtle hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              {/* Google G Logo SVG */}
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Quick Demo Google Account Login */}
            <button
              type="button"
              disabled={isLoading}
              onClick={handleDemoGoogleLogin}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-slate-100 hover:from-slate-100 hover:to-slate-200 border border-slate-200 rounded-2xl text-left transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-cpcl-navy text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                  <Sparkles className="w-4 h-4 text-cpcl-saffron" />
                </div>
                <div>
                  <p className="text-xs font-bold text-cpcl-navy">
                    {isLoading ? 'Signing in with Google...' : 'Quick Demo Google Sign-In'}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Anand Sundaram &bull; Apex Valves &amp; Automation
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cpcl-navy group-hover:translate-x-1 transition-all" />
            </button>
          </div>

          {/* Info Card */}
          <div className="mt-8 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <p className="text-xs text-slate-600 font-medium">
              Enterprise Procurement Single Sign-On
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Your Google organization account links automatically with your CPCL bidder profile and GeM compliance record.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 font-mono">
            <span>Government e-Marketplace (GeM)</span>
            <span>Chennai Petroleum Corporation Ltd.</span>
          </div>
        </div>
      </div>
    </div>
  )
}
