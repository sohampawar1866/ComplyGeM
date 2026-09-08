import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from './Button'
import { Badge } from './Badge'
import {
  ShieldCheck,
  UserCheck,
  FileSpreadsheet,
  FileText,
  LogOut,
  LogIn,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react'

export const Header: React.FC = () => {
  const { user, role, logout, switchDemoRole } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false)

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-40 shadow-subtle">
      {/* Tier 1: Official Government of India Top Bar */}
      <div className="bg-[#001428] text-slate-300 text-xs py-1.5 px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logos/ashoka-emblem.svg"
              alt="Ashoka Lion Capital Emblem"
              className="h-5 w-auto filter invert"
            />
            <div className="flex items-center gap-2">
              <span className="font-semibold text-white tracking-wide">भारत सरकार</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-200">Government of India</span>
              <span className="hidden md:inline text-slate-500">-</span>
              <span className="hidden md:inline text-slate-400">
                Ministry of Petroleum & Natural Gas
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="hidden sm:inline text-cpcl-saffron font-mono font-medium">
              SIH 2026 #26100
            </span>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <div className="flex items-center gap-2">
              <span className="hover:text-white cursor-pointer transition-colors">English</span>
              <span className="text-slate-600">/</span>
              <span className="hover:text-white cursor-pointer transition-colors font-sans">
                हिन्दी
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

      {/* Tier 2: Main CPCL & GeM Identity and Navigation */}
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
              <Badge variant="class_i_mii" size="sm" className="hidden lg:inline-flex">
                CPCL Manali
              </Badge>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mt-0.5 truncate max-w-[150px] xs:max-w-[220px] sm:max-w-none">
              AI Integrated Bid Compliance Platform
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <Link
            to="/"
            className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
              isActive('/')
                ? 'bg-slate-100 text-cpcl-navy font-semibold'
                : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
            }`}
          >
            Overview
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

          {role === 'officer' && (
            <>
              <Link
                to="/officer"
                className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                  isActive('/officer')
                    ? 'bg-slate-100 text-cpcl-navy font-semibold'
                    : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
                }`}
              >
                Officer Cockpit
              </Link>
              <Link
                to="/officer/logic"
                className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                  isActive('/officer/logic')
                    ? 'bg-slate-100 text-cpcl-navy font-semibold'
                    : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
                }`}
              >
                Verification Logic
              </Link>
              <Link
                to="/officer/audit"
                className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                  isActive('/officer/audit')
                    ? 'bg-slate-100 text-cpcl-navy font-semibold'
                    : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
                }`}
              >
                Audit Trail
              </Link>
            </>
          )}

          {role === 'bidder' && (
            <Link
              to="/my-bids"
              className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-colors ${
                isActive('/my-bids')
                  ? 'bg-slate-100 text-cpcl-navy font-semibold'
                  : 'text-slate-600 hover:text-cpcl-navy hover:bg-slate-50'
              }`}
            >
              My Bids
            </Link>
          )}
        </nav>

        {/* User / Action Area */}
        <div className="hidden md:flex items-center gap-3">
          {/* Quick Demo Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-full text-xs font-medium text-slate-700 transition-colors border border-slate-300/80 focus:outline-none"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Role:</span>
              <strong className="text-cpcl-navy uppercase font-mono">
                {role === 'officer' ? 'Officer' : 'Bidder'}
              </strong>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {roleDropdownOpen && (
              <div
                className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                onClick={() => setRoleDropdownOpen(false)}
              >
                <div className="px-3 py-1.5 border-b border-slate-100 text-slate-400 font-mono uppercase text-[10px]">
                  Switch Demo Persona
                </div>
                <button
                  onClick={() => {
                    switchDemoRole('officer')
                    navigate('/officer')
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-slate-50 transition-colors ${
                    role === 'officer' ? 'text-cpcl-navy font-bold bg-slate-50' : 'text-slate-700'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-cpcl-navy" />
                  <div>
                    <p className="font-semibold">Procurement Officer</p>
                    <p className="text-[10px] text-slate-500">Shri Rajesh Kumar (DGM)</p>
                  </div>
                </button>
                <button
                  onClick={() => {
                    switchDemoRole('bidder')
                    navigate('/my-bids')
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-slate-50 transition-colors ${
                    role === 'bidder' ? 'text-cpcl-navy font-bold bg-slate-50' : 'text-slate-700'
                  }`}
                >
                  <UserCheck className="w-4 h-4 text-cpcl-saffron" />
                  <div>
                    <p className="font-semibold">Registered Bidder</p>
                    <p className="text-[10px] text-slate-500">Vikram Shenoy (Apex Valves)</p>
                  </div>
                </button>
              </div>
            )}
          </div>

          {user ? (
            <div className="flex items-center gap-2">
              {role === 'officer' ? (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => navigate('/officer/create-tender')}
                  leftIcon={<FileSpreadsheet className="w-3.5 h-3.5" />}
                >
                  Publish Tender
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => navigate('/tenders')}
                  leftIcon={<FileText className="w-3.5 h-3.5" />}
                >
                  Explore Tenders
                </Button>
              )}
              <button
                onClick={() => {
                  logout()
                  navigate('/auth')
                }}
                className="p-2 text-slate-500 hover:text-cpcl-red hover:bg-red-50 rounded-full transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/auth')}
              leftIcon={<LogIn className="w-3.5 h-3.5" />}
            >
              Portal Login
            </Button>
          )}
        </div>

        {/* Mobile menu hamburger */}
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
          <div className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
            >
              Overview
            </Link>
            <Link
              to="/tenders"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
            >
              Tenders Catalog
            </Link>
            {role === 'officer' && (
              <>
                <Link
                  to="/officer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
                >
                  Officer Cockpit
                </Link>
                <Link
                  to="/officer/logic"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
                >
                  Verification Logic &amp; Rules
                </Link>
                <Link
                  to="/officer/create-tender"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
                >
                  Create New Tender
                </Link>
                <Link
                  to="/officer/audit"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
                >
                  Audit Trail
                </Link>
              </>
            )}
            {role === 'bidder' && (
              <Link
                to="/my-bids"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-2 text-sm font-medium rounded-xl hover:bg-slate-50"
              >
                My Submissions
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <div className="text-xs font-mono text-slate-500 uppercase">Current Persona:</div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant={role === 'officer' ? 'primary' : 'outline'}
                onClick={() => {
                  switchDemoRole('officer')
                  setMobileMenuOpen(false)
                  navigate('/officer')
                }}
              >
                Officer Mode
              </Button>
              <Button
                size="sm"
                variant={role === 'bidder' ? 'primary' : 'outline'}
                onClick={() => {
                  switchDemoRole('bidder')
                  setMobileMenuOpen(false)
                  navigate('/my-bids')
                }}
              >
                Bidder Mode
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
