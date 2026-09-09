import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from './Button'
import { Badge } from './Badge'
import {
  LogOut,
  Menu,
  X,
  FileSpreadsheet,
  ShieldCheck,
} from 'lucide-react'

export const Header: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const displayName = user?.name || user?.email?.split('@')[0] || 'Procurement Officer'
  const displayInitial = (displayName.charAt(0) || 'O').toUpperCase()

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true
    if (path !== '/' && location.pathname.startsWith(path)) return true
    return false
  }

  return (
    <header className="w-full sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
      {/* Tier 1: Official National Portal Utility Bar */}
      <div className="bg-[#001428] text-slate-200 text-[11px] py-1 px-4 sm:px-8 border-b border-slate-800">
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
              Ministry of Petroleum &amp; Natural Gas &bull; CPCL Manali Complex
            </span>
          </div>

          <div className="flex items-center gap-4 text-slate-300">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#de2d26] animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-rose-300 font-semibold">
                Officer Cockpit Secure Session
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

      {/* Tier 2: Main Directorate Identity and 3-Part Navigation */}
      <div className="w-full px-6 sm:px-12 py-3 flex items-center justify-between gap-4">
        
        {/* Part 1 (Far Left): Brand Logos & Title */}
        <div className="flex items-center justify-start shrink-0">
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/logos/cpcl-logo.png"
                alt="CPCL Logo"
                className="h-9 sm:h-10 w-auto object-contain"
              />
              <div className="h-6 w-[1px] bg-slate-300" />
              <img
                src="/assets/logos/gem-logo.svg"
                alt="Government e-Marketplace GeM"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>
            <div className="flex flex-col ml-0.5 min-w-0">
              <span className="text-lg sm:text-xl font-black tracking-tight text-cpcl-navy-dark leading-none">
                Comply<span className="text-cpcl-red">GeM</span>
              </span>
              <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 mt-1 truncate">
                Procurement &amp; Contracts Directorate
              </span>
            </div>
          </Link>
        </div>

        {/* Part 2 (Center): Centered Navigation Buttons with Significant Spacing Buffer */}
        {isAuthenticated && (
          <div className="flex-1 hidden lg:flex items-center justify-center px-4 xl:px-8">
            <nav className="flex items-center justify-center gap-1.5 xl:gap-2">
              <Link
                to="/"
                className={`h-9 px-3 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                  isActive('/')
                    ? 'bg-cpcl-navy text-white shadow-sm ring-1 ring-amber-500/50'
                    : 'text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 hover:text-cpcl-navy'
                }`}
              >
                Cockpit
              </Link>
              <Link
                to="/tenders"
                className={`h-9 px-3 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                  isActive('/tenders')
                    ? 'bg-cpcl-navy text-white shadow-sm ring-1 ring-amber-500/50'
                    : 'text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 hover:text-cpcl-navy'
                }`}
              >
                Tenders
              </Link>
              <Link
                to="/logic"
                className={`h-9 px-3 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                  isActive('/logic')
                    ? 'bg-cpcl-navy text-white shadow-sm ring-1 ring-amber-500/50'
                    : 'text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 hover:text-cpcl-navy'
                }`}
              >
                Logic
              </Link>
              <Link
                to="/vigilance"
                className={`h-9 px-3 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-all ${
                  isActive('/vigilance')
                    ? 'bg-red-900 text-white shadow-sm ring-1 ring-amber-500/50'
                    : 'text-slate-700 bg-slate-100/80 hover:bg-red-50 hover:text-red-700'
                }`}
                title="Vigilance CVO Cases"
              >
                <span>Vigilance CVO</span>
              </Link>
              <Link
                to="/revenue"
                className={`h-9 px-3 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center gap-1.5 transition-all ${
                  isActive('/revenue')
                    ? 'bg-emerald-900 text-white shadow-sm ring-1 ring-emerald-500/50'
                    : 'text-slate-700 bg-slate-100/80 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
                title="Revenue Analytics"
              >
                <span>Revenue</span>
              </Link>
              <Link
                to="/audit"
                className={`h-9 px-3 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center transition-all ${
                  isActive('/audit')
                    ? 'bg-cpcl-navy text-white shadow-sm ring-1 ring-amber-500/50'
                    : 'text-slate-700 bg-slate-100/80 hover:bg-slate-200/80 hover:text-cpcl-navy'
                }`}
              >
                Audit
              </Link>
              <Link
                to="/create-tender"
                className="h-9 px-3 rounded-full text-xs font-semibold whitespace-nowrap inline-flex items-center justify-center bg-cpcl-navy hover:bg-cpcl-navy-light text-white shadow-sm"
              >
                + Tender
              </Link>
            </nav>
          </div>
        )}

        {/* Part 3 (Right): User Profile & Officer Identity */}
        <div className="hidden lg:flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-cpcl-navy text-amber-accent font-bold text-xs flex items-center justify-center shadow-subtle border border-amber-accent/30">
                  {displayInitial}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[130px]">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Procurement Officer
                  </span>
                </div>
              </div>

              <button
                onClick={logout}
                className="p-1.5 text-slate-400 hover:text-cpcl-red hover:bg-red-50 rounded-full transition-colors flex items-center gap-1 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-cpcl-navy"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="primary"
              onClick={() => navigate('/login')}
              className="h-9"
            >
              Officer Sign In
            </Button>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-700 rounded-full hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-cpcl-navy"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          {isAuthenticated && (
            <div className="flex flex-col space-y-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Officer Cockpit
              </Link>
              <Link
                to="/tenders"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Tender Management
              </Link>
              <Link
                to="/logic"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Verification Logic &amp; Simulator
              </Link>
              <Link
                to="/vigilance"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-red-50 text-red-700 font-semibold"
              >
                Vigilance CVO Console
              </Link>
              <Link
                to="/revenue"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-emerald-50 text-emerald-700 font-semibold"
              >
                Commercial Revenue Analytics
              </Link>
              <Link
                to="/create-tender"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Create New Tender
              </Link>
              <Link
                to="/audit"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2.5 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Audit Trail
              </Link>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100">
            {isAuthenticated ? (
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs justify-center text-cpcl-red border-red-200 hover:bg-red-50"
                onClick={() => {
                  logout()
                  setMobileMenuOpen(false)
                }}
                leftIcon={<LogOut className="w-3.5 h-3.5" />}
              >
                Sign Out ({user?.name || 'Officer'})
              </Button>
            ) : (
              <Button
                size="sm"
                variant="primary"
                className="w-full text-xs justify-center"
                onClick={() => {
                  navigate('/login')
                  setMobileMenuOpen(false)
                }}
              >
                Officer Sign In
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
