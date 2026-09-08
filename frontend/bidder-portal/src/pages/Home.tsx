import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { formatINR, formatDate } from '../lib/utils'
import { useAuth } from '../context/AuthContext'
import { Modal } from '../components/common/Modal'
import {
  ArrowRight,
  Search,
  Clock,
  ExternalLink,
  AlertTriangle,
  Send,
} from 'lucide-react'

export const Home: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [tenders, setTenders] = useState<Tender[]>([])
  const [activeTab, setActiveTab] = useState<'all' | 'mechanical' | 'chemical'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTenderForAuth, setSelectedTenderForAuth] = useState<Tender | null>(null)

  const handleSubmitBidClick = (tender: Tender) => {
    if (!isAuthenticated) {
      setSelectedTenderForAuth(tender)
    } else {
      navigate(`/submit-bid/${tender.id}`)
    }
  }

  const handleProceedToLogin = () => {
    if (!selectedTenderForAuth) return
    const targetUrl = `/submit-bid/${selectedTenderForAuth.id}`
    navigate(`/login?redirect=${encodeURIComponent(targetUrl)}&tenderTitle=${encodeURIComponent(selectedTenderForAuth.title)}`)
  }

  useEffect(() => {
    const fetchTenders = async () => {
      try {
        const data = await apiClient.getTenders()
        setTenders(data)
      } catch (err) {
        console.warn('Could not fetch tenders:', err)
      }
    }
    fetchTenders()
  }, [])

  const filteredTenders = tenders.filter((t) => {
    if (activeTab === 'all') return true
    if (activeTab === 'mechanical') return t.category.toLowerCase().includes('mech')
    if (activeTab === 'chemical') return t.category.toLowerCase().includes('chem')
    return true
  })

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* ------------------------------------------------------------- */}
      {/* REVAMPED OFFICIAL PSU HERO SECTION */}
      {/* ------------------------------------------------------------- */}
      <section className="relative bg-gradient-to-b from-slate-50 via-white to-slate-50/50 border-b border-slate-200 overflow-hidden">
        {/* Soft Ambient Radial Accents (No Polka Dots) */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 bg-blue-50/80 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-16 w-80 h-80 bg-red-50/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-16 lg:pt-14 lg:pb-18 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Col: Official Copy & Action Controls */}
            <div className="lg:col-span-7 space-y-5">


              {/* Clear, Approachable Editorial Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-cpcl-navy-dark leading-[1.12]">
                CPCL Tender Portal &{' '}
                <span className="text-cpcl-red">Instant Bid Verification.</span>
              </h1>

              {/* Approachable Bidder-Friendly Subtext */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl font-normal">
                Find active tenders from Chennai Petroleum Corporation Limited. Submit your bid proposals online with instant, automated verification of your GST, PAN, MSME Udyam, and Make in India certificates - fast, fair, and transparent.
              </p>

              {/* Interactive Quick Tender Search Box */}
              <div className="pt-1">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    navigate(searchQuery ? `/tenders?q=${encodeURIComponent(searchQuery)}` : '/tenders')
                  }}
                  className="bg-white border border-slate-300 rounded-full p-1.5 shadow-card flex items-center gap-2 max-w-xl focus-within:border-cpcl-navy focus-within:ring-2 focus-within:ring-cpcl-navy/10 transition-all"
                >
                  <div className="pl-3.5 text-slate-400">
                    <Search className="w-4 h-4 text-cpcl-navy" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search active tenders by ID, keyword..."
                    className="w-full text-xs sm:text-sm bg-transparent border-none focus:outline-none placeholder:text-slate-400 font-sans text-slate-900"
                  />
                  <Button size="sm" variant="primary" type="submit" className="shrink-0">
                    <span className="hidden min-[420px]:inline">Search Tenders</span>
                    <span className="min-[420px]:hidden">Search</span>
                  </Button>
                </form>
              </div>

              {/* Action Buttons: Prioritizing Bidders */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <Button
                  size="md"
                  variant="primary"
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/tenders')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Browse Open Tenders
                </Button>

                <Button
                  size="md"
                  variant="outline"
                  className="w-full sm:w-auto"
                  onClick={() => navigate('/auth')}
                >
                  Bidder Portal Sign-In
                </Button>
              </div>
            </div>

            {/* Right Col: High-Res Vibrant Daylight CPCL Refinery Showcase */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-elevated bg-slate-900 group">
                {/* Daylight Distillation Columns Image */}
                <img
                  src="/assets/banners/cpcl-achieving-goals.jpg"
                  alt="CPCL Manali Refinery Distillation Units"
                  className="w-full h-80 sm:h-96 lg:h-[480px] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />

                {/* Readable bottom gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#001428]/90 via-[#001428]/20 to-black/10 pointer-events-none" />

                {/* Bottom Caption Overlay */}
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="bg-[#de2d26] text-white font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                      Class-I Local &ge; 50% MII
                    </span>
                    <span className="text-xs font-mono text-slate-200">
                      Manali Complex, Chennai - 600 068
                    </span>
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-white leading-snug">
                    Crude Distillation & Hydrocracker Units
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                    ComplyGeM connects registered contractors and engineering suppliers directly with CPCL procurement for refinery turnaround, equipment supply, and technical maintenance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 3 SIMPLE STEPS FOR BIDDERS & CONTRACTORS */}
      {/* ------------------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-16">
        <div className="mb-10 max-w-2xl">
          <span className="font-mono text-xs uppercase tracking-widest font-semibold text-cpcl-navy/80 block mb-2">
            Supplier Participation Guide
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-cpcl-navy-dark">
            How to Bid on CPCL Opportunities
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2 leading-relaxed">
            Follow three simple steps to discover refinery solicitations, submit your statutory documents online, and track your qualification status.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Step 1 */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-full bg-cpcl-navy text-white flex items-center justify-center font-bold text-sm mb-5">
                01
              </div>
              <h3 className="text-lg font-bold text-cpcl-navy-dark tracking-tight mb-2">
                Find Open Solicitations
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Browse active procurement opportunities across CPCL Manali refinery units. Filter by engineering category, contract value, and MSE preference.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-cpcl-navy">
              <span>View Requirements</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-full bg-cpcl-red text-white flex items-center justify-center font-bold text-sm mb-5">
                02
              </div>
              <h3 className="text-lg font-bold text-cpcl-navy-dark tracking-tight mb-2">
                Submit Documents Online
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Upload your audited balance sheet, GSTIN, PAN, and MSME Udyam details. Guided checks ensure all required certificates are uploaded correctly before final submission.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-cpcl-navy">
              <span>Paperless Filing</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-subtle flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-full bg-cpcl-saffron text-white flex items-center justify-center font-bold text-sm mb-5">
                03
              </div>
              <h3 className="text-lg font-bold text-cpcl-navy-dark tracking-tight mb-2">
                Track Real-Time Status
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Monitor your submission on your bidder dashboard. Receive clear milestone updates, technical compliance remarks, and qualification notices transparently.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-cpcl-navy">
              <span>Transparent Updates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* ACTIVE TENDERS QUICK PREVIEW DRAWER */}
      {/* ------------------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest font-semibold text-cpcl-navy/80 block mb-1">
              Current Solicitations - CPCL Manali Refinery
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-cpcl-navy-dark">
              Active CPCL Tenders Open for Bidding
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'all'
                  ? 'bg-cpcl-navy text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              All Categories
            </button>
            <button
              onClick={() => setActiveTab('mechanical')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'mechanical'
                  ? 'bg-cpcl-navy text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              Turnaround & Mech
            </button>
            <button
              onClick={() => setActiveTab('chemical')}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeTab === 'chemical'
                  ? 'bg-cpcl-navy text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              Chemicals
            </button>
          </div>
        </div>

        {/* Tenders Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTenders.slice(0, 4).map((tender) => (
            <div
              key={tender.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 hover:shadow-elevated transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3 gap-2">
                  <span className="font-mono text-xs font-bold text-cpcl-navy px-3 py-1 bg-slate-100 rounded-full border border-slate-200">
                    {tender.tender_number}
                  </span>
                  <Badge variant="compliant" size="sm" dot>
                    {tender.status}
                  </Badge>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-cpcl-navy-dark tracking-tight mb-2 group-hover:text-cpcl-navy transition-colors">
                  {tender.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed mb-5">
                  {tender.description}
                </p>

                <div className="grid grid-cols-2 gap-4 py-3 border-y border-slate-100 mb-5 text-xs">
                  <div>
                    <span className="text-slate-400 block font-mono text-[10px] uppercase">
                      Estimated Value
                    </span>
                    <span className="font-bold font-mono text-cpcl-navy text-sm">
                      {formatINR(tender.estimated_value)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-mono text-[10px] uppercase">
                      Closing Date
                    </span>
                    <span className="font-medium text-slate-700 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-cpcl-saffron" />
                      {formatDate(tender.closing_date)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {tender.mse_preference && (
                    <Badge variant="msme" size="sm">
                      MSE Sambandh Preference
                    </Badge>
                  )}
                  <Badge variant="class_i_mii" size="sm">
                    {tender.min_make_in_india_pct}% Local Content
                  </Badge>
                  <Badge variant="land_border" size="sm">
                    Rule 144(xi) Screened
                  </Badge>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-slate-100 mt-auto">
                <Link
                  to={`/tenders/${tender.id}`}
                  className="text-xs font-semibold text-cpcl-navy hover:underline flex items-center justify-center sm:justify-start gap-1"
                >
                  <span>View Specifications</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>

                <Button
                  size="sm"
                  variant="primary"
                  className="w-full sm:w-auto"
                  onClick={() => handleSubmitBidClick(tender)}
                >
                  Submit Bid Proposal
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Button
            size="md"
            variant="outline"
            onClick={() => navigate('/tenders')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            View All Open CPCL Tenders
          </Button>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* CORPORATE REFINERY CREDENTIALS FOOTPRINT BANNER */}
      {/* ------------------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-20">
        <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-[#001428] text-white p-8 sm:p-12 lg:p-16 shadow-elevated">
          {/* Full-width refinery background image with smooth right-to-left fade & subtle opacity */}
          <div className="absolute inset-0 z-0">
            <img
              src="/assets/banners/cpcl-achieving-goals.jpg"
              alt="CPCL Achieving Goals"
              className="w-full h-full object-cover object-center opacity-25"
            />
            {/* Linear gradient: deep dark navy on left for crisp text contrast, fading softly toward right */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#001428] via-[#001428]/90 to-[#001428]/35 pointer-events-none" />
          </div>

          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="font-mono text-xs uppercase tracking-widest text-cpcl-saffron font-bold">
              Chennai Petroleum Corporation Limited - CPSE
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Fueling the Nation's Growth with Integrity and Transparent Governance.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Formed in 1965 as MRL and now a premier Group Company of Indian Oil Corporation Limited, CPCL processes diverse crude grades supplying fuel across Southern India. ComplyGeM ensures every Rupee in procurement conforms to sovereign compliance standards.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <Button
                variant="accent"
                className="w-full sm:w-auto"
                onClick={() => navigate('/tenders')}
              >
                Browse Tender Opportunities
              </Button>
              <Button
                variant="outline"
                className="w-full sm:w-auto bg-white text-cpcl-navy hover:bg-slate-100 border-white shadow-sm font-semibold"
                onClick={() => navigate('/auth')}
              >
                Bidder Portal Sign-In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Sign In Required Modal */}
      <Modal
        isOpen={Boolean(selectedTenderForAuth)}
        onClose={() => setSelectedTenderForAuth(null)}
        title="Sign In Required to Submit Bid"
        eyebrow="Authentication Required"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-amber-800 text-sm">
                You cannot submit a bid proposal without signing in.
              </p>
              <p className="text-amber-700 mt-1 leading-relaxed">
                To guarantee statutory compliance and procurement integrity under GeM Rule 144(xi), every bidder must be authenticated before submitting technical proposals and declarations.
              </p>
            </div>
          </div>

          {selectedTenderForAuth && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">
                Target Tender
              </span>
              <p className="font-bold text-cpcl-navy mt-0.5">{selectedTenderForAuth.title}</p>
              <p className="font-mono text-slate-500 text-[11px] mt-0.5">{selectedTenderForAuth.tender_number}</p>
            </div>
          )}

          <p className="text-xs text-slate-500 leading-relaxed">
            Please sign in using Google SSO or your contractor credentials. After signing in, you will be automatically redirected directly into the bid submission wizard.
          </p>

          <div className="pt-2 flex items-center justify-end gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedTenderForAuth(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleProceedToLogin}
              rightIcon={<Send className="w-3.5 h-3.5" />}
            >
              Sign In to Proceed
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
