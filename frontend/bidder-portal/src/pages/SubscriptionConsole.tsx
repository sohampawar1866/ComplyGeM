import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useSubscription, Invoice } from '../context/SubscriptionContext'
import { InvoiceModal } from '../components/subscription/InvoiceModal'
import { 
  Check, 
  Crown, 
  Zap, 
  ShieldCheck, 
  Receipt, 
  Calendar, 
  Sparkles, 
  CreditCard, 
  ArrowUpRight,
  AlertTriangle,
  Clock,
  Building2,
  FileText
} from 'lucide-react'

declare global {
  interface Window {
    Razorpay?: any
  }
}

export const SubscriptionConsole: React.FC = () => {
  const { user } = useAuth()
  const { 
    subscription, 
    invoices, 
    usagePercentage, 
    createRazorpayOrder, 
    verifyPayment, 
    mockUpgradePlan 
  } = useSubscription()

  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY')
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isProcessing, setIsProcessing] = useState<boolean>(false)
  const [demoModalTier, setDemoModalTier] = useState<'BUSINESS' | 'ENTERPRISE' | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  const handleUpgradeClick = async (tier: 'BUSINESS' | 'ENTERPRISE') => {
    setIsProcessing(true)
    try {
      // 1. Attempt server order creation
      const order = await createRazorpayOrder(tier, billingCycle)

      // 2. Check if Razorpay JS SDK loaded
      if (typeof window !== 'undefined' && window.Razorpay && order.id && !order.id.startsWith('order_mock_')) {
        const options = {
          key: order.keyId || 'rzp_test_CPCLComplyGeM',
          amount: order.amount,
          currency: order.currency || 'INR',
          name: 'ComplyGeM Platform',
          description: `Subscription Upgrade to ${tier} Plan (${billingCycle})`,
          image: '/assets/logos/cpcl-logo.png',
          order_id: order.id,
          handler: async (response: any) => {
            try {
              await verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                tier,
                billingCycle
              })
              showToast(`Upgraded to ${tier} Tier successfully.`)
            } catch (err: any) {
              showToast(`Payment verification failed: ${err.message}`)
            }
          },
          prefill: {
            name: user?.company_name || user?.name || 'CPCL Bidder',
            email: user?.email || '',
            contact: user?.phone || ''
          },
          theme: {
            color: '#001428' // CPCL Navy
          }
        }
        const razorpayInstance = new window.Razorpay(options)
        razorpayInstance.open()
      } else {
        // Fallback: Open demo confirmation modal
        setDemoModalTier(tier)
      }
    } catch (err: any) {
      console.warn('Subscription upgrade flow falling back to demo modal:', err)
      setDemoModalTier(tier)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleExecuteDemoPayment = async () => {
    if (!demoModalTier) return
    setIsProcessing(true)
    try {
      const success = await mockUpgradePlan(demoModalTier, billingCycle)
      if (success) {
        showToast(`Demo payment confirmed. Tier upgraded to ${demoModalTier}.`)
        setDemoModalTier(null)
      } else {
        showToast('Payment simulator failed.')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const currentTier = subscription?.tier || 'FREE_GOV'
  const usedBids = subscription?.bidsUsedThisMonth || 0
  const limitBids = subscription?.monthlyBidLimit || 3

  // Meter color logic
  const meterColor = usagePercentage >= 90 ? 'bg-rose-500' : usagePercentage >= 70 ? 'bg-amber-500' : 'bg-emerald-500'

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-slideUp">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-cpcl-navy/10 text-cpcl-navy text-xs font-bold uppercase tracking-wider">
                CPCL GeM Commercial Console
              </span>
              <span className="text-xs font-mono text-slate-400">| GFR Rule 144(cb) Compliant</span>
            </div>
            <h1 className="text-3xl font-black text-cpcl-navy-dark tracking-tight">
              Subscription &amp; Entitlements Engine
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your tier features, monitor monthly GFR submission quotas, and access GST-compliant tax invoices.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-3 shadow-sm">
              <ShieldCheck className="w-6 h-6 text-emerald-500" />
              <div>
                <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Current Account Tier</p>
                <p className="text-sm font-black text-cpcl-navy uppercase">{currentTier}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Current Active Plan & Usage Overview Card */}
        <div className="bg-gradient-to-r from-cpcl-navy-dark via-cpcl-navy to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
            <Crown className="w-72 h-72 text-white" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            
            {/* Left: Active Tier Badge & Details */}
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-xs font-medium">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>Active Subscription Status</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {currentTier === 'FREE_GOV' ? 'Government Free Tier' : `${currentTier} Plan`}
              </h2>
              <div className="flex items-center gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Valid Until: {subscription?.validUntil ? new Date(subscription.validUntil).toLocaleDateString('en-IN') : 'Lifetime Free'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Status: <span className="font-bold text-emerald-400 uppercase">{subscription?.status || 'ACTIVE'}</span></span>
                </div>
              </div>
            </div>

            {/* Middle: Usage Progress Meter */}
            <div className="bg-white/10 backdrop-blur-md p-5 rounded-xl border border-white/10 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-200">Monthly Bid Submissions</span>
                <span className="font-mono font-bold text-white">
                  {usedBids} / {limitBids >= 9999 ? '∞ Unlimited' : `${limitBids} Bids`}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden p-0.5">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${meterColor}`} 
                  style={{ width: `${limitBids >= 9999 ? 5 : usagePercentage}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-300">
                <span>{usagePercentage}% Capacity Used</span>
                {usagePercentage >= 90 && (
                  <span className="text-rose-300 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Quota Near Limit
                  </span>
                )}
              </div>
            </div>

            {/* Right: Upgrade CTA */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
              {currentTier !== 'ENTERPRISE' ? (
                <a
                  href="#pricing-plans"
                  className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 group"
                >
                  <Sparkles className="w-4 h-4 text-slate-950 group-hover:rotate-12 transition-transform" />
                  Upgrade Subscriptions
                </a>
              ) : (
                <div className="px-6 py-3 bg-white/10 rounded-xl text-center text-xs font-semibold text-amber-300 border border-white/20">
                  ⚡ Highest Enterprise Tier Active
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Pricing & Tier Selection Section */}
        <div id="pricing-plans" className="space-y-6 pt-4">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl font-black text-cpcl-navy">Flexible Plans for Every Contractor</h2>
            <p className="text-sm text-slate-500">
              Scale your bidding velocity, gain full statutory document digitization, and accelerate tender evaluations.
            </p>

            {/* Monthly vs Annual Billing Toggle */}
            <div className="inline-flex items-center p-1.5 bg-slate-200/80 rounded-full border border-slate-300 mt-4">
              <button
                onClick={() => setBillingCycle('MONTHLY')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                  billingCycle === 'MONTHLY'
                    ? 'bg-cpcl-navy text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Monthly Billing
              </button>
              <button
                onClick={() => setBillingCycle('ANNUAL')}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                  billingCycle === 'ANNUAL'
                    ? 'bg-cpcl-navy text-white shadow-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Annual Billing
                <span className="px-2 py-0.5 text-[10px] bg-emerald-500 text-slate-950 rounded-full font-black uppercase">
                  Save 20%
                </span>
              </button>
            </div>
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Free / Gov Card */}
            <div className={`bg-white rounded-2xl border p-6 flex flex-col justify-between shadow-sm transition-all relative ${
              currentTier === 'FREE_GOV' ? 'border-2 border-cpcl-navy shadow-md' : 'border-slate-200 hover:border-slate-300'
            }`}>
              {currentTier === 'FREE_GOV' && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cpcl-navy text-white text-[10px] font-extrabold uppercase px-3 py-1 rounded-full tracking-wider shadow">
                  Your Current Plan
                </span>
              )}
              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                  FREE
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Gov / Basic</h3>
                  <p className="text-xs text-slate-500 mt-1">For micro-enterprises &amp; occasional bidders.</p>
                </div>

                <div className="py-2 border-y border-slate-100">
                  <span className="text-3xl font-black text-slate-900">₹0</span>
                  <span className="text-xs text-slate-400 font-medium"> / month</span>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-600">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span><strong>3 Bid Submissions</strong> per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Basic Rule 144(cb) Compliance Check</span>
                  </li>
                  <li className="flex items-center gap-2 text-slate-400">
                    <Check className="w-4 h-4 text-slate-300 shrink-0" />
                    <span>Standard Queue Processing</span>
                  </li>
                  <li className="flex items-center gap-2 text-slate-400">
                    <Check className="w-4 h-4 text-slate-300 shrink-0" />
                    <span>Community Support</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  disabled={currentTier === 'FREE_GOV'}
                  className="w-full py-3 px-4 rounded-xl text-xs font-bold transition-all bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
                >
                  {currentTier === 'FREE_GOV' ? 'Active Tier' : 'Downgrade to Free'}
                </button>
              </div>
            </div>

            {/* Business Tier Card (Featured) */}
            <div className={`bg-white rounded-2xl border p-6 flex flex-col justify-between shadow-xl transition-all relative overflow-hidden ${
              currentTier === 'BUSINESS' ? 'border-2 border-emerald-500' : 'border-2 border-cpcl-navy'
            }`}>
              <div className="absolute top-0 right-0 bg-cpcl-navy text-white text-[10px] font-black uppercase px-4 py-1 rounded-bl-xl tracking-wider">
                MOST POPULAR
              </div>

              {currentTier === 'BUSINESS' && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full tracking-wider shadow">
                  Your Current Plan
                </span>
              )}

              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-cpcl-navy text-white flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-cpcl-navy">Business Tier</h3>
                  <p className="text-xs text-slate-500 mt-1">For active suppliers submitting regular GeM tenders.</p>
                </div>

                <div className="py-2 border-y border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-cpcl-navy-dark">
                      {billingCycle === 'ANNUAL' ? '₹3,999' : '₹4,999'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium"> / month</span>
                  </div>
                  {billingCycle === 'ANNUAL' && (
                    <p className="text-[11px] text-emerald-600 font-semibold mt-1">Billed annually at ₹47,990/yr (+18% GST)</p>
                  )}
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span><strong>25 Bid Submissions</strong> per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span><strong>Statutory Document Digitization</strong> &amp; Parsing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Priority Technical Queue Evaluation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Instant Land Border Declaration Validation</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  disabled={currentTier === 'BUSINESS' || isProcessing}
                  onClick={() => handleUpgradeClick('BUSINESS')}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                    currentTier === 'BUSINESS'
                      ? 'bg-emerald-100 text-emerald-800 cursor-not-allowed border border-emerald-300'
                      : 'bg-cpcl-navy hover:bg-cpcl-navy-light text-white'
                  }`}
                >
                  {currentTier === 'BUSINESS' ? (
                    'Active Plan'
                  ) : (
                    <>
                      Upgrade to Business <CreditCard className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Enterprise Tier Card */}
            <div className={`bg-white rounded-2xl border p-6 flex flex-col justify-between shadow-sm transition-all relative ${
              currentTier === 'ENTERPRISE' ? 'border-2 border-amber-500 shadow-md' : 'border-slate-200 hover:border-slate-300'
            }`}>
              {currentTier === 'ENTERPRISE' && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-slate-950 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full tracking-wider shadow">
                  Your Current Plan
                </span>
              )}

              <div className="space-y-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                  <Crown className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Enterprise Tier</h3>
                  <p className="text-xs text-slate-500 mt-1">For high-volume prime contractors &amp; conglomerates.</p>
                </div>

                <div className="py-2 border-y border-slate-100">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">
                      {billingCycle === 'ANNUAL' ? '₹11,999' : '₹14,999'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium"> / month</span>
                  </div>
                  {billingCycle === 'ANNUAL' && (
                    <p className="text-[11px] text-emerald-600 font-semibold mt-1">Billed annually at ₹1,43,990/yr (+18% GST)</p>
                  )}
                </div>

                <ul className="space-y-2.5 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span><strong>Unlimited Bid Submissions</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Dedicated REST API Access</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Custom GFR Rule Engine Customization</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Dedicated CPCL Account Manager</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  disabled={currentTier === 'ENTERPRISE' || isProcessing}
                  onClick={() => handleUpgradeClick('ENTERPRISE')}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                    currentTier === 'ENTERPRISE'
                      ? 'bg-amber-100 text-amber-800 cursor-not-allowed border border-amber-300'
                      : 'bg-slate-900 hover:bg-slate-800 text-white'
                  }`}
                >
                  {currentTier === 'ENTERPRISE' ? (
                    'Active Plan'
                  ) : (
                    <>
                      Upgrade to Enterprise <Crown className="w-3.5 h-3.5 text-amber-400" />
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Billing History & Invoices Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-cpcl-navy flex items-center gap-2">
                <Receipt className="w-5 h-5 text-cpcl-navy" />
                Billing History &amp; GST Invoices
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Official tax invoices (SAC 998313) for CPCL commercial transactions with 18% GST breakdown.
              </p>
            </div>
            <span className="text-xs font-mono bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-semibold">
              {invoices.length} {invoices.length === 1 ? 'Record' : 'Records'}
            </span>
          </div>

          {invoices.length === 0 ? (
            <div className="text-center py-10 space-y-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">No Billing Transactions Recorded</p>
              <p className="text-xs text-slate-400">Upgrade to a Business or Enterprise tier to generate tax receipts.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-y border-slate-200">
                  <tr>
                    <th className="p-3">Receipt No</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Tier / Cycle</th>
                    <th className="p-3">Base Price</th>
                    <th className="p-3">GST (18%)</th>
                    <th className="p-3">Total Amount</th>
                    <th className="p-3">Payment Method</th>
                    <th className="p-3 text-right">Tax Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3 font-mono font-bold text-cpcl-navy">{inv.receiptNumber}</td>
                      <td className="p-3 font-mono text-slate-600">
                        {new Date(inv.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-cpcl-navy/10 text-cpcl-navy rounded font-bold text-[10px] uppercase">
                          {inv.tier} ({inv.billingCycle})
                        </span>
                      </td>
                      <td className="p-3 font-mono text-slate-600">
                        ₹{(inv.baseAmount || Math.round(inv.amount / 1.18)).toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 font-mono text-slate-600">
                        ₹{((inv.cgst || 0) + (inv.sgst || 0) || Math.round(inv.amount * 0.18)).toLocaleString('en-IN')}
                      </td>
                      <td className="p-3 font-mono font-bold text-slate-900">
                        ₹{inv.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600" />
                          {inv.paymentMethod || 'Razorpay UPI'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-100 hover:bg-cpcl-navy hover:text-white text-cpcl-navy font-semibold text-xs transition-colors"
                        >
                          <span>View PDF</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* Demo Razorpay Checkout Simulator Modal */}
      {demoModalTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-cpcl-navy text-white flex items-center justify-center font-bold text-sm">
                  ₹
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Razorpay Payment Simulator</h3>
                  <p className="text-[10px] text-slate-400 font-mono">CPCL ComplyGeM Test Sandbox</p>
                </div>
              </div>
              <button 
                onClick={() => setDemoModalTier(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-200 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Plan Upgrade:</span>
                <span className="font-bold text-cpcl-navy">{demoModalTier} ({billingCycle})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Price (+18% GST):</span>
                <span className="font-mono font-bold text-slate-900">
                  ₹{demoModalTier === 'BUSINESS' ? (billingCycle === 'ANNUAL' ? '47,990' : '4,999') : (billingCycle === 'ANNUAL' ? '1,43,990' : '14,999')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Gateway:</span>
                <span className="font-mono text-emerald-600">Simulated UPI / NetBanking</span>
              </div>
            </div>

            <div className="space-y-3">
              <button
                disabled={isProcessing}
                onClick={handleExecuteDemoPayment}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
              >
                {isProcessing ? 'Processing Payment...' : 'Complete Payment Demo Success'}
              </button>
              <button
                onClick={() => setDemoModalTier(null)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl"
              >
                Cancel Transaction
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Tax Invoice Modal */}
      <InvoiceModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  )
}
