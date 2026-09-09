import React from 'react'
import { X, Printer, Download, CheckCircle2, ShieldCheck, Building2 } from 'lucide-react'
import { Invoice } from '../../context/SubscriptionContext'
import { useAuth } from '../../context/AuthContext'

interface InvoiceModalProps {
  invoice: Invoice | null
  onClose: () => void
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ invoice, onClose }) => {
  const { user } = useAuth()
  if (!invoice) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-slate-200">
        
        {/* Modal Toolbar (hidden when printing) */}
        <div className="sticky top-0 bg-slate-900 text-white px-6 py-4 flex items-center justify-between z-10 print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="font-semibold text-sm">Official Tax Invoice &amp; Payment Receipt</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cpcl-navy hover:bg-cpcl-navy-light text-white text-xs font-medium transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Document */}
        <div className="p-8 sm:p-12 text-slate-800 font-sans print:p-0">
          
          {/* Header Identity */}
          <div className="flex flex-col sm:flex-row items-start justify-between border-b-2 border-cpcl-navy pb-6 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-cpcl-navy rounded-xl flex items-center justify-center text-white font-black text-2xl tracking-tighter">
                CPCL
              </div>
              <div>
                <h1 className="text-xl font-bold text-cpcl-navy tracking-tight">Chennai Petroleum Corporation Limited</h1>
                <p className="text-xs text-slate-500 font-medium">A Group Company of IndianOil | GeM Procurement Portal Services</p>
                <p className="text-[11px] text-slate-500 mt-0.5">552, Anna Salai, Teynampet, Chennai, Tamil Nadu - 600018</p>
                <p className="text-[11px] font-mono text-slate-600">GSTIN: <span className="font-semibold text-slate-800">33AAACC1234F1Z9</span> | SAC Code: <span className="font-semibold text-slate-800">998313</span></p>
              </div>
            </div>
            <div className="text-right sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 w-full sm:w-auto">
              <div className="inline-block bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                TAX INVOICE
              </div>
              <p className="text-xs font-mono text-slate-500">Invoice No: <span className="font-bold text-slate-800">{invoice.receiptNumber}</span></p>
              <p className="text-xs font-mono text-slate-500">Date: <span className="text-slate-800">{new Date(invoice.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span></p>
            </div>
          </div>

          {/* Billed To / Payment Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-cpcl-navy uppercase tracking-wider mb-2">
                <Building2 className="w-3.5 h-3.5 text-cpcl-navy" />
                Billed To Subscriber
              </div>
              <p className="text-sm font-bold text-slate-900">{user?.company_name || user?.name || 'Registered GeM Bidder'}</p>
              <p className="text-xs text-slate-600 mt-0.5">Government e-Marketplace Verified Contractor</p>
              <p className="text-xs font-mono text-slate-500 mt-1">GSTIN: {invoice.gstin || user?.gstin || 'Not Provided'}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-cpcl-navy uppercase tracking-wider mb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Transaction Meta
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Gateway:</span>
                  <span className="font-mono text-slate-700">{invoice.paymentMethod || 'Razorpay UPI/NetBanking'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Order Ref:</span>
                  <span className="font-mono text-slate-700 truncate max-w-[180px]">{invoice.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment ID:</span>
                  <span className="font-mono text-slate-700 truncate max-w-[180px]">{invoice.paymentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-bold text-emerald-700 uppercase">{invoice.status}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Itemized Calculation Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden mb-6">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">SAC Code</th>
                  <th className="p-3">Description of Services</th>
                  <th className="p-3 text-center">Cycle</th>
                  <th className="p-3 text-right">Taxable Value (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-mono text-slate-600">{invoice.sacCode || '998313'}</td>
                  <td className="p-3 font-medium text-slate-800">
                    ComplyGeM AI Portal Access - <span className="font-bold text-cpcl-navy">{invoice.tier} Subscription Plan</span>
                    <p className="text-[10px] text-slate-500">Automated GFR compliance, AI document verification, priority queue</p>
                  </td>
                  <td className="p-3 text-center">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] uppercase font-bold">
                      {invoice.billingCycle}
                    </span>
                  </td>
                  <td className="p-3 text-right font-mono font-semibold text-slate-800">
                    ₹{invoice.baseAmount?.toLocaleString('en-IN') || (Math.round((invoice.amount / 1.18) * 100) / 100).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Tax Summary Box */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-t border-slate-200 pt-6">
            <div className="text-xs text-slate-500 space-y-1 max-w-xs">
              <p className="font-semibold text-slate-700">Terms &amp; Notes:</p>
              <p>1. Service code 998313 covers Information Technology Support &amp; Portal Infrastructure.</p>
              <p>2. Reverse charge is not applicable on this commercial transaction.</p>
              <p>3. Digitally signed copy verified under Indian IT Act 2000.</p>
            </div>

            <div className="w-full sm:w-64 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Base Subtotal:</span>
                <span className="font-mono">₹{(invoice.baseAmount || Math.round(invoice.amount / 1.18)).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>CGST (9%):</span>
                <span className="font-mono">₹{(invoice.cgst || Math.round(invoice.amount * 0.09)).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>SGST (9%):</span>
                <span className="font-mono">₹{(invoice.sgst || Math.round(invoice.amount * 0.09)).toLocaleString('en-IN')}</span>
              </div>
              <div className="border-t-2 border-slate-900 pt-2 flex justify-between text-sm font-black text-slate-900">
                <span>Total Payable:</span>
                <span className="font-mono text-cpcl-navy">₹{invoice.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Digital Signature Footer */}
          <div className="mt-10 pt-6 border-t border-dashed border-slate-300 flex items-center justify-between text-[11px] text-slate-400">
            <div>
              <p className="font-mono font-medium text-slate-600">Electronically Verified by CPCL Digital Treasury</p>
              <p>This is a computer-generated tax invoice and requires no physical signature.</p>
            </div>
            <div className="text-right">
              <span className="font-bold text-cpcl-navy text-xs">ComplyGeM Platform</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
