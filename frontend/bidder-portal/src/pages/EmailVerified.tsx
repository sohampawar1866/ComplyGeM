import React from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { CheckCircle, Info } from 'lucide-react'

export const EmailVerified: React.FC = () => {
  const [searchParams] = useSearchParams()
  const verified = searchParams.get('verified')

  const isAlready = verified === 'already'
  const isSuccess = verified === 'true'

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#f7f9fb] px-4">
      <div className="w-full max-w-md text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
          {isSuccess ? (
            <>
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-extrabold text-cpcl-navy tracking-tight mb-3">
                Email Verified
              </h1>
              <p className="text-sm text-slate-500 leading-relaxed mb-8">
                Your account has been successfully verified. You can now sign in and start applying to tenders.
              </p>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 bg-cpcl-navy text-white text-sm font-semibold py-3 px-8 rounded-full hover:opacity-90 transition-opacity"
              >
                Sign In Now
              </Link>
            </>
          ) : isAlready ? (
            <>
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-6">
                <Info className="w-8 h-8 text-blue-500" />
              </div>
              <h1 className="text-2xl font-extrabold text-cpcl-navy tracking-tight mb-3">
                Already Verified
              </h1>
              <p className="text-sm text-slate-500 leading-relaxed mb-8">
                This verification link has already been used. Your account is active — you can sign in directly.
              </p>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 bg-cpcl-navy text-white text-sm font-semibold py-3 px-8 rounded-full hover:opacity-90 transition-opacity"
              >
                Sign In
              </Link>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
                <Info className="w-8 h-8 text-red-400" />
              </div>
              <h1 className="text-2xl font-extrabold text-cpcl-navy tracking-tight mb-3">
                Invalid Link
              </h1>
              <p className="text-sm text-slate-500 leading-relaxed mb-8">
                This verification link is invalid or has expired. Please register again or contact support.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-cpcl-navy text-white text-sm font-semibold py-3 px-8 rounded-full hover:opacity-90 transition-opacity"
              >
                Register Again
              </Link>
            </>
          )}

          <div className="mt-8 pt-6 border-t border-slate-100 text-[11px] text-slate-400 font-mono">
            Government e-Marketplace (GeM) &bull; Chennai Petroleum Corporation Limited
          </div>
        </div>
      </div>
    </div>
  )
}
