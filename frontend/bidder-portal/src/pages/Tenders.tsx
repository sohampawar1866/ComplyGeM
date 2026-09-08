import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { formatINR } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { useAuth } from '../context/AuthContext'
import { Modal } from '../components/common/Modal'
import {
  Search,
  Building2,
  ArrowRight,
  RotateCcw,
  AlertTriangle,
  Send,
} from 'lucide-react'

export const Tenders: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [searchParams] = useSearchParams()
  const [tenders, setTenders] = useState<Tender[]>([])
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [onlyMse, setOnlyMse] = useState(false)
  const [minMiiFilter, setMinMiiFilter] = useState<number>(0)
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
    const q = searchParams.get('q')
    if (q !== null) {
      setSearchQuery(q)
    }
  }, [searchParams])

  useEffect(() => {
    const load = async () => {
      try {
        const list = await apiClient.getTenders()
        setTenders(list)
      } catch (err) {
        console.warn('Could not load tenders:', err)
      }
    }
    load()
  }, [])

  const categories = [
    'ALL',
    'Mechanical & Turnaround',
    'Instrumentation & IoT',
    'Chemicals & Catalysts',
    'Civil Infrastructure',
  ]

  const filtered = tenders.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tender_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.refinery_unit.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesCategory =
      selectedCategory === 'ALL' || t.category.toLowerCase().includes(selectedCategory.toLowerCase())

    const matchesMse = !onlyMse || t.mse_preference

    const matchesMii = t.min_make_in_india_pct >= minMiiFilter

    return matchesSearch && matchesCategory && matchesMse && matchesMii
  })

  return (
    <div className="min-h-screen bg-cpcl-surface pb-24">
      {/* Page Header Banner */}
      <div className="bg-white border-b border-slate-200 py-10 px-4 sm:px-8 shadow-subtle">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs uppercase tracking-widest text-cpcl-navy/70 font-semibold">
                Chennai Petroleum Corporation Limited - Manali Refinery
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-cpcl-navy-dark">
              Procurement Tender Repository
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">
              Public e-Procurement catalog under GFR 2017. Automated compliance checks verify technical and statutory eligibility upfront.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="w-full sm:w-auto"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('ALL')
                setOnlyMse(false)
                setMinMiiFilter(0)
              }}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reset Filters
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-subtle flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by tender #, title, refinery unit..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cpcl-navy focus:border-cpcl-navy transition-all"
            />
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-cpcl-navy text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-cpcl-navy'
                }`}
              >
                {cat === 'ALL' ? 'All Tenders' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Supplementary Filter Toggles */}
        <div className="flex flex-wrap items-center gap-6 mb-8 text-xs text-slate-600 px-2">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyMse}
              onChange={(e) => setOnlyMse(e.target.checked)}
              className="rounded text-cpcl-navy focus:ring-cpcl-navy h-4 w-4"
            />
            <span className="font-semibold text-slate-700">MSE Sambandh Preference Only</span>
          </label>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">Min Make In India %:</span>
            <select
              value={minMiiFilter}
              onChange={(e) => setMinMiiFilter(Number(e.target.value))}
              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-cpcl-navy"
            >
              <option value={0}>Any (0%+)</option>
              <option value={50}>Class-I (&ge;50%)</option>
              <option value={60}>High Domestic (&ge;60%)</option>
            </select>
          </div>

          <div className="ml-auto text-xs font-mono text-slate-500">
            Showing <strong className="text-cpcl-navy">{filtered.length}</strong> active procurement tenders
          </div>
        </div>

        {/* Tenders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tender) => (
            <div
              key={tender.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-subtle hover:shadow-elevated transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Header info */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-[11px] font-bold text-cpcl-navy bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                    {tender.tender_number}
                  </span>
                  <Badge variant="compliant" size="sm" dot>
                    {tender.status}
                  </Badge>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-cpcl-navy-dark tracking-tight mb-2 group-hover:text-cpcl-navy transition-colors">
                  {tender.title}
                </h2>

                <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3 font-mono">
                  <Building2 className="w-3.5 h-3.5 text-cpcl-saffron" />
                  <span>{tender.refinery_unit}</span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-5">
                  {tender.description}
                </p>

                {/* Financial and Timing Specs */}
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 grid grid-cols-2 gap-2 mb-4 text-xs">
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
                      Min Turnover
                    </span>
                    <span className="font-semibold font-mono text-slate-800">
                      {formatINR(tender.min_turnover)}
                    </span>
                  </div>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {tender.mse_preference && (
                    <Badge variant="msme" size="sm">
                      MSE Sambandh
                    </Badge>
                  )}
                  <Badge variant="class_i_mii" size="sm">
                    {tender.min_make_in_india_pct}% Local Content
                  </Badge>
                  <Badge variant="land_border" size="sm">
                    Rule 144(xi)
                  </Badge>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-auto">
                <Link
                  to={`/tenders/${tender.id}`}
                  className="text-xs font-semibold text-cpcl-navy hover:underline flex items-center justify-center sm:justify-start gap-1"
                >
                  <span>View Specifications</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Button
                  size="sm"
                  variant="primary"
                  className="w-full sm:w-auto"
                  onClick={() => handleSubmitBidClick(tender)}
                >
                  Submit Bid
                </Button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <p className="text-base font-semibold text-slate-700">No matching tenders found</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing filters or search terms.</p>
          </div>
        )}
      </div>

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
                To maintain statutory integrity under CPCL &amp; GeM procurement guidelines, contractor identity verification is required before initiating a bid submission.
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
