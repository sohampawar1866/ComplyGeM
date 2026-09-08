import React, { useState } from 'react'
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiClient } from '../api/client'
import { Lock, ArrowRight, ShieldAlert, UserCheck, Mail, User, CheckCircle2, Info } from 'lucide-react'

export const OfficerAuth: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const verified = searchParams.get('verified')
  const { login } = useAuth()
  const destination = (location.state as any)?.from?.pathname || '/'

  const [mode, setMode] = useState<'LOGIN' | 'REGISTER' | 'FORGOT'>('LOGIN')
  
  // Login fields
  const [email, setEmail] = useState('rajesh.kumar@cpcl.co.in')
  const [password, setPassword] = useState('••••••••')

  // Register fields
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regConfirmPassword, setRegConfirmPassword] = useState('')

  // Forgot password field
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSent, setForgotSent] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [msg, setMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMsg(null)
    try {
      await login('officer', { email, password })
      navigate(destination, { replace: true })
    } catch (err: any) {
      setMsg({ type: 'error', text: 'Authentication failed. Verify your credentials.' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickLogin = async () => {
    setIsLoading(true)
    try {
      await login('officer', { email: 'rajesh.kumar@cpcl.co.in', password: 'password' })
      navigate(destination, { replace: true })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setMsg(null)
    if (regPassword !== regConfirmPassword) {
      setMsg({ type: 'error', text: 'Passwords do not match.' })
      return
    }
    if (regPassword.length < 8) {
      setMsg({ type: 'error', text: 'Password must be at least 8 characters.' })
      return
    }

    setIsLoading(true)
    try {
      const res = await apiClient.registerOfficer({
        name: regName,
        email: regEmail,
        password: regPassword,
        confirmPassword: regConfirmPassword,
      })
      if (res.success) {
        setMsg({ type: 'success', text: res.message })
      } else {
        setMsg({ type: 'error', text: res.message })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await apiClient.forgotPassword(forgotEmail)
    } finally {
      setIsLoading(false)
      setForgotSent(true)
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col md:flex-row antialiased bg-[#f7f9fb] text-slate-900">
      {/* LEFT PANEL: Enterprise Directorate Security Brand */}
      <div className="relative w-full md:w-1/2 min-h-[460px] md:min-h-[calc(100vh-140px)] flex flex-col justify-between p-6 sm:p-10 lg:p-16 overflow-hidden bg-[#001428]">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/banners/cpcl-achieving-goals.jpg"
            alt="CPCL Manali Complex"
            className="w-full h-full object-cover object-center filter brightness-75 contrast-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#001428] via-[#001428]/95 to-[#001428]/80" />
        </div>

        <div className="relative z-10">
          <span className="font-mono text-xs uppercase tracking-widest text-[#de2d26] font-bold">
            CPCL Procurement &amp; Contracts Directorate
          </span>
        </div>

        <div className="relative z-10 max-w-md my-auto py-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Authorized Procurement Officer Console.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
            Supervise tender compliance evaluations, resolve GFR Rule 144(xi) land-border discrepancies, verify ICAI UDIN certificates, and execute formal qualification orders.
          </p>

          <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold font-mono text-white tracking-tight">CVC / CAG</p>
              <p className="text-xs text-slate-400 font-mono mt-0.5">Statutory Audit Trail</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-mono text-cpcl-saffron tracking-tight">100%</p>
              <p className="text-xs text-slate-400 font-mono mt-0.5">Deterministic Rules</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3 text-xs text-slate-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Restricted Sovereign CPSE Environment - IT Act 2000</span>
        </div>
      </div>

      {/* RIGHT PANEL: Officer Authentication Studio */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md">
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full mb-6 max-w-xs mx-auto">
            <button
              onClick={() => { setMode('LOGIN'); setMsg(null); }}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all ${
                mode === 'LOGIN' ? 'bg-white text-cpcl-navy shadow-sm' : 'text-slate-500 hover:text-cpcl-navy'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('REGISTER'); setMsg(null); }}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all ${
                mode === 'REGISTER' ? 'bg-white text-cpcl-navy shadow-sm' : 'text-slate-500 hover:text-cpcl-navy'
              }`}
            >
              Register Officer
            </button>
          </div>

          {/* Feedback message */}
          {msg && (
            <div className={`rounded-2xl px-4 py-3 text-xs mb-4 ${
              msg.type === 'error' ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
            }`}>
              {msg.text}
            </div>
          )}

          {/* Verification parameter banner from email redirect */}
          {verified === 'true' && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-emerald-900">Officer Account Verified</p>
                <p className="text-xs text-emerald-700 mt-0.5">Your official institutional credentials have been verified. Please sign in below.</p>
              </div>
            </div>
          )}
          {verified === 'already' && (
            <div className="mb-6 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-blue-900">Account Already Verified</p>
                <p className="text-xs text-blue-700 mt-0.5">Your officer account was previously activated. You may sign in directly.</p>
              </div>
            </div>
          )}

          {/* MODE: LOGIN */}
          {mode === 'LOGIN' && (
            <>
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy-dark tracking-tight">
                  Officer Sign In
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-2">
                  Sign in with your CPCL employee credentials.
                </p>
              </div>

              <div className="bg-[#f0f5fa] border border-blue-100 rounded-2xl p-3.5 mb-6 flex gap-3 items-start">
                <ShieldAlert className="w-4 h-4 text-cpcl-navy mt-0.5 shrink-0" />
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-cpcl-navy-dark font-semibold">Restricted System:</strong> Restricted to authorized CPCL tender evaluators. All actions are logged.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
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
                    <button
                      type="button"
                      onClick={() => setMode('FORGOT')}
                      className="text-xs text-cpcl-navy hover:underline font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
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

                {/* Quick demo sign in */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleQuickLogin}
                    className="w-full py-2.5 px-4 rounded-full border border-slate-200 text-xs font-mono font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-cpcl-navy" />
                    <span>Demo Officer: Shri Rajesh Kumar (DGM)</span>
                  </button>
                </div>
              </form>
            </>
          )}

          {/* MODE: REGISTER */}
          {mode === 'REGISTER' && (
            <>
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy-dark tracking-tight">
                  Officer Registration
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-2">
                  Register with your institutional designation to obtain evaluator rights.
                </p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Officer Full Name &amp; Designation
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. Shri Rajesh Kumar (DGM)"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all"
                    />
                    <User className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Official CPCL Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="officer.name@cpcl.co.in"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute right-4 top-3.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                    Master Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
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
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all font-mono"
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
                    <span>{isLoading ? 'Registering...' : 'Submit Officer Registration'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          )}

          {/* MODE: FORGOT */}
          {mode === 'FORGOT' && (
            <>
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-cpcl-navy-dark tracking-tight">
                  Officer Password Recovery
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-2">
                  Enter your registered institutional email to reset your master credentials.
                </p>
              </div>

              {forgotSent ? (
                <div className="text-center py-6 bg-slate-50 rounded-2xl border border-slate-200 p-6">
                  <p className="text-sm font-semibold text-cpcl-navy mb-2">Instructions Dispatched</p>
                  <p className="text-xs text-slate-500 mb-4">
                    If {forgotEmail} is registered, password recovery instructions have been sent.
                  </p>
                  <button
                    onClick={() => { setMode('LOGIN'); setForgotSent(false); }}
                    className="text-xs text-cpcl-navy font-semibold hover:underline cursor-pointer"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgot} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-slate-600 font-semibold mb-1.5">
                      CPCL Email ID
                    </label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="officer.name@cpcl.co.in"
                      className="w-full px-4 py-3 bg-white border border-slate-300 rounded-2xl text-sm text-slate-900 focus:outline-none focus:border-cpcl-navy focus:ring-2 focus:ring-cpcl-navy/10 transition-all"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-cpcl-navy text-white text-sm font-semibold py-3.5 px-6 rounded-full hover:bg-cpcl-navy-light transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 cursor-pointer"
                    >
                      <span>{isLoading ? 'Processing...' : 'Send Recovery Instructions'}</span>
                    </button>
                  </div>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => setMode('LOGIN')}
                      className="text-xs text-cpcl-navy hover:underline cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          <div className="mt-12 text-center text-[11px] text-slate-400 font-mono">
            Ministry of Petroleum &amp; Natural Gas &bull; Chennai Petroleum Corporation Limited
          </div>
        </div>
      </div>
    </div>
  )
}
