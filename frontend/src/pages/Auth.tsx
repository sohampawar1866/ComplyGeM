import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { ShieldCheck, UserCheck, Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react'

export const Auth: React.FC = () => {
  const navigate = useNavigate()
  const { login, switchDemoRole } = useAuth()
  const [activeRole, setActiveRole] = useState<'officer' | 'bidder'>('bidder')
  const [email, setEmail] = useState('bidder@apexvalves.com')
  const [password, setPassword] = useState('••••••••')
  const [isLoading, setIsLoading] = useState(false)

  const handleRoleChange = (role: 'officer' | 'bidder') => {
    setActiveRole(role)
    if (role === 'officer') {
      setEmail('rajesh.kumar@cpcl.co.in')
    } else {
      setEmail('bidder@apexvalves.com')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await login(activeRole, { email, password })
      navigate(activeRole === 'officer' ? '/officer' : '/my-bids')
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickLogin = (role: 'officer' | 'bidder') => {
    switchDemoRole(role)
    navigate(role === 'officer' ? '/officer' : '/my-bids')
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col lg:flex-row bg-white">
      {/* ------------------------------------------------------------- */}
      {/* LEFT 50%: Split Studio Visual Column */}
      {/* ------------------------------------------------------------- */}
      <div className="lg:w-1/2 relative bg-[#001428] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden">
        {/* CPCL Refinery Image Background with Blend */}
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/banners/cpcl-slider-tanks.jpg"
            alt="CPCL Refinery Tanks"
            className="w-full h-full object-cover object-center opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001428] via-[#001428]/80 to-[#001428]/95" />
        </div>

        {/* Top Branding */}
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logos/cpcl-logo.png"
              alt="CPCL"
              className="h-10 w-auto bg-white p-1 rounded-lg"
            />
            <div className="h-6 w-[1px] bg-white/20" />
            <img
              src="/assets/logos/gem-logo.svg"
              alt="GeM"
              className="h-8 w-auto bg-white p-1 rounded-lg"
            />
          </div>

          <div className="pt-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cpcl-saffron font-bold">
              Secure Single Sign-On (SSO) Portal
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mt-2 leading-tight">
              Enterprise Authentication for CPCL Manali Procurement
            </h1>
          </div>
        </div>

        {/* Middle Compliance Manifesto Quote */}
        <div className="relative z-10 my-10 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-sm">
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed italic">
            "Public procurement by CPSEs requires uncompromising vigilance. ComplyGeM unifies statutory verification against Rule 144(xi), MSME Sambandh, and Make in India frameworks into a single tamper-evident platform."
          </p>
          <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="font-mono text-cpcl-saffron">General Financial Rules (GFR 2017)</span>
            <span className="text-slate-400">Govt of India Directive</span>
          </div>
        </div>

        {/* Bottom Feature Bullets */}
        <div className="relative z-10 space-y-2.5 text-xs text-slate-300 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Encrypted e-Tendering session with HMAC integrity validation</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Role-Based Access Control (RBAC) for Bidder & Evaluator</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Direct GeM & MCA-21 API Gateway Integration</span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* RIGHT 50%: Split Studio Interactive Auth Form */}
      {/* ------------------------------------------------------------- */}
      <div className="lg:w-1/2 p-8 sm:p-12 lg:p-16 flex items-center justify-center bg-cpcl-surface">
        <div className="w-full max-w-md space-y-8">
          {/* Header */}
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold block mb-1">
              Select Your Access Tier
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy-dark">
              Sign In to ComplyGeM
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Authenticate using your official CPCL credentials or registered bidder account.
            </p>
          </div>

          {/* Role Pill Tabs */}
          <div className="p-1 bg-slate-200/80 rounded-full flex gap-1 border border-slate-300/80">
            <button
              type="button"
              onClick={() => handleRoleChange('bidder')}
              className={`flex-1 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 flex items-center justify-center gap-1.5 ${
                activeRole === 'bidder'
                  ? 'bg-white text-cpcl-navy shadow-sm'
                  : 'text-slate-600 hover:text-cpcl-navy'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Bidder / Vendor</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('officer')}
              className={`flex-1 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 flex items-center justify-center gap-1.5 ${
                activeRole === 'officer'
                  ? 'bg-white text-cpcl-navy shadow-sm'
                  : 'text-slate-600 hover:text-cpcl-navy'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Procurement Officer</span>
            </button>
          </div>

          {/* Quick Demo Fill Pill Buttons */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5">
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 font-semibold block mb-2">
              SIH 2026 Instant Demo Access (1-Click)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('officer')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs transition-colors flex items-center gap-2 group"
              >
                <div className="w-6 h-6 rounded-full bg-cpcl-navy text-white flex items-center justify-center font-bold text-[10px]">
                  O
                </div>
                <div>
                  <p className="font-bold text-cpcl-navy leading-tight">Officer Cockpit</p>
                  <p className="text-[10px] text-slate-500">Shri Rajesh Kumar</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('bidder')}
                className="w-full text-left px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs transition-colors flex items-center gap-2 group"
              >
                <div className="w-6 h-6 rounded-full bg-cpcl-saffron text-white flex items-center justify-center font-bold text-[10px]">
                  B
                </div>
                <div>
                  <p className="font-bold text-cpcl-navy leading-tight">Bidder Portal</p>
                  <p className="text-[10px] text-slate-500">Vikram Shenoy</p>
                </div>
              </button>
            </div>
          </div>

          {/* Regular Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase font-semibold text-slate-700 mb-1.5">
                Official Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    activeRole === 'officer'
                      ? 'officer@cpcl.co.in'
                      : 'authorized.signatory@company.com'
                  }
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy focus:border-cpcl-navy transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase font-semibold text-slate-700">
                  Password
                </label>
                <span className="text-xs text-cpcl-navy hover:underline cursor-pointer">
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy focus:border-cpcl-navy transition-all"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full mt-2"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Authenticate & Continue
            </Button>
          </form>

          {/* External Google OAuth Button */}
          <div className="relative pt-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase font-mono">
              <span className="bg-cpcl-surface px-3 text-slate-500">Or Continue With</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleQuickLogin(activeRole)}
            className="w-full py-2.5 px-4 bg-white border border-slate-300 rounded-full text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-400 transition-all flex items-center justify-center gap-2 shadow-subtle"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
              />
            </svg>
            <span>Sign in with Google Workspace</span>
          </button>
        </div>
      </div>
    </div>
  )
}
