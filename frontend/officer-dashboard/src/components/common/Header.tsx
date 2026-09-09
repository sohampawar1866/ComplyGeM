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

      {/* Tier 2: Main Directorate Identity and Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between">
        {/* Brand Logos */}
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
              <Badge variant="flagged" size="sm" className="hidden lg:inline-flex bg-slate-100 text-cpcl-navy border-slate-300">
                Officer Portal
              </Badge>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mt-0.5 truncate max-w-[150px] xs:max-w-[220px] sm:max-w-none">
              Procurement &amp; Contracts Directorate
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        {isAuthenticated && (
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <Link
              to="/"
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                isActive('/')
                  ? 'bg-slate-100 text-cpcl-navy font-semibold'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
              }`}
            >
              Cockpit
            </Link>
            <Link
              to="/tenders"
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                isActive('/tenders')
                  ? 'bg-slate-100 text-cpcl-navy font-semibold'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
              }`}
            >
              Tenders
            </Link>
            <Link
              to="/logic"
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                isActive('/logic')
                  ? 'bg-slate-100 text-cpcl-navy font-semibold'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
              }`}
            >
              Verification Logic
            </Link>
            <Link
              to="/vigilance"
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors flex items-center gap-1.5 ${
                isActive('/vigilance')
                  ? 'bg-red-50 text-red-700 font-bold border border-red-200'
                  : 'text-slate-600 hover:text-red-700 hover:bg-red-50/50'
              }`}
            >
              <span>Vigilance CVO</span>
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
            </Link>
            <Link
              to="/audit"
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                isActive('/audit')
                  ? 'bg-slate-100 text-cpcl-navy font-semibold'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
              }`}
            >
              Audit Trail
            </Link>
            <Link
              to="/officer/revenue"
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors flex items-center gap-1.5 ${
                isActive('/officer/revenue') || isActive('/revenue')
                  ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                  : 'text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/50'
              }`}
            >
              <span>Revenue MRR</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </Link>
          </nav>
        )}

        {/* User / Action Area */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && (
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              onClick={() => navigate('/create-tender')}
              leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
            >
              New Tender
            </Button>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
                <div className="w-6 h-6 rounded-full bg-[#001428] text-white flex items-center justify-center font-bold text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-cpcl-saffron" />
                </div>
                <div className="text-left text-xs max-w-[170px] truncate">
                  <p className="font-semibold text-cpcl-navy leading-none truncate">{user.name || user.email || 'Officer'}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">{user.officer_designation || 'CPCL Officer'}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                title="Sign Out"
                className="p-1.5 text-slate-400 hover:text-[#de2d26] rounded-full hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="primary"
              onClick={() => navigate('/login')}
            >
              Officer Sign In
            </Button>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden items-center gap-2">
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
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          {isAuthenticated && (
            <div className="flex flex-col space-y-1">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Officer Cockpit
              </Link>
              <Link
                to="/tenders"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Tender Management
              </Link>
              <Link
                to="/logic"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Verification Logic &amp; Simulator
              </Link>
              <Link
                to="/create-tender"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                Create New Tender
              </Link>
              <Link
                to="/audit"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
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
                className="w-full text-xs justify-center text-[#de2d26]"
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
