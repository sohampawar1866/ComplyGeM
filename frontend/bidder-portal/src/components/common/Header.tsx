import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSubscription } from '../../context/SubscriptionContext'
import { Button } from './Button'
import { Badge } from './Badge'
import {
  LogOut,
  Menu,
  X,
} from 'lucide-react'

export const Header: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const { subscription } = useSubscription()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const displayName = user?.name || user?.company_name || user?.email?.split('@')[0] || 'Bidder'
  const displayInitial = (displayName.charAt(0) || 'B').toUpperCase()

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true
    if (path !== '/' && location.pathname.startsWith(path)) return true
    return false
  }

  return (
    <header className="w-full sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
      {/* Tier 1: Official National Portal Utility Bar */}
      <div className="bg-cpcl-navy-dark text-slate-200 text-[11px] py-1 px-4 sm:px-8 border-b border-cpcl-navy/40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 font-medium">
              <img
                src="/assets/logos/ashoka-emblem.svg"
                alt="Government of India"
                className="h-3.5 w-auto invert opacity-90"
              />
              <span className="tracking-wide">Government of India</span>
            </div>
            <span className="text-slate-500">|</span>
            <span className="hidden sm:inline text-slate-300">
              Ministry of Petroleum &amp; Natural Gas
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                Bidder Portal Live
              </span>
            </div>
            <img
              src="/assets/logos/india-gov-logo.png"
              alt="india.gov.in"
              className="h-4 w-auto hidden sm:block opacity-80"
            />
          </div>
        </div>
      </div>

      {/* Tier 2: Main Identity and 3-Part Navigation */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
        
        {/* Part 1 (Far Left): Brand Logos & Title */}
        <div className="flex items-center justify-start shrink-0">
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/logos/cpcl-logo.png"
                alt="CPCL Logo"
                className="h-9 sm:h-11 w-auto object-contain"
              />
              <div className="h-6 sm:h-7 w-[1px] bg-slate-300" />
              <img
                src="/assets/logos/gem-logo.svg"
                alt="Government e-Marketplace GeM"
                className="h-7 sm:h-9 w-auto object-contain"
              />
            </div>
            <div className="flex flex-col ml-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-2xl font-black tracking-tight text-cpcl-navy-dark leading-none">
                  Comply<span className="text-cpcl-red">GeM</span>
                </span>
                <Badge variant="class_i_mii" size="sm" className="hidden lg:inline-flex">
                  CPCL Manali
                </Badge>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mt-0.5 truncate max-w-[150px] xs:max-w-[220px] sm:max-w-none">
                Bidder &amp; Contractor Portal
              </span>
            </div>
          </Link>
        </div>

        {/* Part 2 (Center): Centered Navigation Buttons with Significant Spacing Buffer */}
        <div className="flex-1 hidden lg:flex items-center justify-center px-4 xl:px-12">
          <nav className="flex items-center justify-center gap-1.5 xl:gap-2.5">
            <Link
              to="/"
              className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                isActive('/')
                  ? 'bg-slate-100 text-cpcl-navy shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50 border border-transparent'
              }`}
            >
              Overview
            </Link>
            {isAuthenticated && (
              <Link
                to="/dashboard"
                className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                  isActive('/dashboard')
                    ? 'bg-slate-100 text-cpcl-navy shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50 border border-transparent'
                }`}
              >
                Dashboard
              </Link>
            )}
            <Link
              to="/tenders"
              className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                isActive('/tenders')
                  ? 'bg-slate-100 text-cpcl-navy shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50 border border-transparent'
              }`}
            >
              Active Tenders
            </Link>
            {isAuthenticated && (
              <Link
                to="/my-bids"
                className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                  isActive('/my-bids')
                    ? 'bg-slate-100 text-cpcl-navy shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50 border border-transparent'
                }`}
              >
                My Submissions
              </Link>
            )}
            {isAuthenticated && (
              <Link
                to="/subscription"
                className={`h-9 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-all ${
                  isActive('/subscription')
                    ? 'bg-cpcl-navy text-white shadow-sm ring-1 ring-amber-500/50'
                    : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50 border border-transparent'
                }`}
              >
                <span>Subscription</span>
                <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-emerald-500 text-slate-950 uppercase leading-none">
                  {subscription?.tier === 'ENTERPRISE' ? 'ENTERPRISE' : subscription?.tier === 'BUSINESS' ? 'BUSINESS' : 'PLANS'}
                </span>
              </Link>
            )}
          </nav>
        </div>

        {/* Part 3 (Far Right): Strict User Profile & Sign Out Button */}
        <div className="hidden md:flex items-center justify-end shrink-0 gap-2.5">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <div className="h-9 flex items-center gap-2 bg-slate-100 px-3 rounded-full border border-slate-200 shadow-sm">
                <div className="w-6 h-6 rounded-full bg-cpcl-navy text-white flex items-center justify-center font-bold text-[11px]">
                  {displayInitial}
                </div>
                <div className="text-left text-xs whitespace-nowrap">
                  <p className="font-bold text-cpcl-navy leading-none truncate max-w-[120px]">{displayName}</p>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5 leading-none">Authenticated</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logout()
                  navigate('/')
                }}
                title="Sign Out"
                className="p-2 text-slate-400 hover:text-red-600 rounded-full hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="primary"
              onClick={() => navigate('/auth')}
              className="h-9"
            >
              Bidder Sign In
            </Button>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-700 rounded-full hover:bg-slate-100 focus:outline-none"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 shadow-lg absolute w-full">
          <div className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
            >
              Overview
            </Link>
            {isAuthenticated && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Dashboard
              </Link>
            )}
            <Link
              to="/tenders"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
            >
              Active Tenders
            </Link>
            {isAuthenticated && (
              <Link
                to="/my-bids"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                My Submissions
              </Link>
            )}
            {isAuthenticated && (
              <Link
                to="/subscription"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50 text-cpcl-navy font-bold flex items-center justify-between"
              >
                <span>Subscription Plan</span>
                <span className="px-2 py-0.5 text-[10px] bg-emerald-500 text-slate-950 font-bold rounded uppercase">PRO</span>
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100">
            {isAuthenticated ? (
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs justify-center text-[#de2d26]"
                onClick={() => {
                  logout()
                  setMobileMenuOpen(false)
                }}
                leftIcon={<LogOut className="w-3.5 h-3.5" />}
              >
                Sign Out ({displayName})
              </Button>
            ) : (
              <Button
                size="sm"
                variant="primary"
                className="w-full text-xs justify-center"
                onClick={() => {
                  navigate('/auth')
                  setMobileMenuOpen(false)
                }}
              >
                Bidder Sign In
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
