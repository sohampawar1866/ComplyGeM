import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import { Tender } from '../api/types'
import { formatINR } from '../lib/utils'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { useAuth } from '../context/AuthContext'
import { Modal } from '../components/common/Modal'
import { ScrollProgressRail } from '../components/common/ScrollProgressRail'
import { GenericCarousel } from '../components/common/GenericCarousel'
import {
  Search,
  Building2,
  ArrowRight,
  RotateCcw,
  AlertTriangle,
  Send,
  ShieldCheck,
  Award,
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

  const railPanels = [
    { id: 'panel-tender-hero', label: 'Tender Search & Filters' },
    { id: 'panel-tender-catalog', label: 'Procurement Solicitations' },
  ]

  return (
    <div className="min-h-screen bg-paper text-ink relative pb-24">
      <ScrollProgressRail panels={railPanels} />

      {/* Panel 1: Tender Search & Filters Section */}
      <section id="panel-tender-hero" className="relative flex flex-col justify-center px-4 sm:px-8 py-10 bg-white border-b border-hairline">
        <div className="max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-mono text-xs uppercase tracking-widest text-amber-accent font-semibold px-3 py-1 bg-navy/10 rounded-full border border-amber-accent/30">
                  Chennai Petroleum Corporation Limited &bull; Manali Refinery
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-ink">
                Procurement Tender Repository
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-2xl font-sans leading-relaxed">
                Public e-Procurement catalog under GFR 2017 &amp; GeM guidelines. Automated compliance checks verify technical and statutory eligibility upfront.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="w-full sm:w-auto border-slate-300 hover:bg-slate-50"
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

          {/* Search & Filter Bar */}
          <div className="bg-paper rounded-3xl border border-hairline p-5 shadow-subtle flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Box */}
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by tender #, title, refinery unit..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-hairline rounded-full text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-accent focus:border-amber-accent transition-all font-sans"
              />
            </div>

            {/* Category Chips */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    selectedCategory === cat
                      ? 'bg-navy text-paper shadow-md border border-amber-accent/30'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-hairline'
                  }`}
                >
                  {cat === 'ALL' ? 'All Solicitations' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Supplementary Filter Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-6 text-xs text-slate-600 px-2">
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyMse}
                  onChange={(e) => setOnlyMse(e.target.checked)}
                  className="rounded border-slate-300 text-amber-accent focus:ring-amber-accent h-4 w-4"
                />
                <span className="font-semibold text-slate-800">MSE Sambandh Preference Only</span>
              </label>

              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">Min Make In India %:</span>
                <select
                  value={minMiiFilter}
                  onChange={(e) => setMinMiiFilter(Number(e.target.value))}
                  className="bg-white border border-hairline rounded-lg px-2.5 py-1 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-amber-accent"
                >
                  <option value={0}>Any (0%+)</option>
                  <option value={50}>Class-I (&ge;50%)</option>
                  <option value={60}>High Domestic (&ge;60%)</option>
                </select>
              </div>
            </div>

            <div className="text-xs font-mono text-slate-500">
              Showing <strong className="text-navy font-bold">{filtered.length}</strong> active procurement solicitations
            </div>
          </div>
        </div>
      </section>

      {/* Panel 2: Procurement Solicitations Catalog Grid */}
      <section id="panel-tender-catalog" className="relative flex flex-col justify-center px-4 sm:px-8 py-12 max-w-7xl mx-auto w-full">
        {/* Tenders Carousel */}
        <GenericCarousel
          items={filtered}
          getItemKey={(tender) => tender.id}
          itemCountLabel="Tenders in Deck"
          emptyMessage={
            <div className="text-center py-12">
              <p className="text-base font-semibold text-slate-700">No matching procurement solicitations found</p>
              <p className="text-xs text-slate-500 mt-1">Try clearing filters or search query.</p>
            </div>
          }
          renderCard={(tender) => (
            <div
              className="bg-white rounded-3xl border border-hairline p-6 sm:p-7 shadow-subtle hover:shadow-card hover:border-amber-accent/60 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden h-full"
            >
              {/* Subtle top accent line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-accent/20 via-amber-accent to-amber-accent/20 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="space-y-4">
                {/* Header info */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-navy bg-paper px-3 py-1 rounded-full border border-hairline">
                    {tender.tender_number}
                  </span>
                  <Badge variant="compliant" size="sm" dot>
                    {tender.status}
                  </Badge>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-ink tracking-tight group-hover:text-amber-accent transition-colors leading-snug">
                    {tender.title}
                  </h2>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1.5 font-mono">
                    <Building2 className="w-3.5 h-3.5 text-amber-accent shrink-0" />
                    <span>{tender.refinery_unit}</span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-sans">
                  {tender.description}
                </p>

                {/* Financial and Timing Specs Card */}
                <div className="bg-paper rounded-2xl p-4 border border-hairline grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block font-mono text-[10px] uppercase font-semibold">
                      Estimated Value
                    </span>
                    <span className="font-bold font-mono text-navy text-base">
                      {formatINR(tender.estimated_value)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-mono text-[10px] uppercase font-semibold">
                      Min Turnover
                    </span>
                    <span className="font-semibold font-mono text-slate-800 text-xs">
                      {formatINR(tender.min_turnover)}
                    </span>
                  </div>
                </div>

                {/* Statutory Badges */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Badge variant="class_i_mii" size="sm">
                    Class-I Local ({tender.min_make_in_india_pct}% MII)
                  </Badge>
                  <Badge variant="land_border" size="sm">
                    Rule 144(xi) Verified
                  </Badge>
                  {tender.mse_preference && (
                    <Badge variant="msme" size="sm">
                      MSE Sambandh
                    </Badge>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-5 mt-6 border-t border-hairline flex items-center justify-between gap-3">
                <Link
                  to={`/tenders/${tender.id}`}
                  className="text-xs font-semibold text-navy hover:text-amber-accent flex items-center gap-1 transition-colors"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Button
                  size="sm"
                  variant="primary"
                  className="bg-navy text-paper hover:bg-navy-deep font-semibold shadow-sm"
                  onClick={() => handleSubmitBidClick(tender)}
                >
                  Submit Proposal
                </Button>
              </div>
            </div>
          )}
        />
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
                Authentication Required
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
              <p className="font-bold text-navy mt-0.5">{selectedTenderForAuth.title}</p>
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
              className="bg-navy text-paper hover:bg-navy-deep"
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

