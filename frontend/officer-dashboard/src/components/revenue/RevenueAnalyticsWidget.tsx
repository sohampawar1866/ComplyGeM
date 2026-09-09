import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { DollarSign, TrendingUp, ArrowUpRight } from 'lucide-react'
import { apiClient } from '../../api/client'

export const RevenueAnalyticsWidget: React.FC = () => {
  const [mrr, setMrr] = useState<number>(0)
  const [subscribers, setSubscribers] = useState<number>(0)
  const [distribution, setDistribution] = useState<{ business: number; enterprise: number }>({ business: 0, enterprise: 0 })

  useEffect(() => {
    const fetchWidgetData = async () => {
      try {
        const data = await apiClient.getRevenueStats()
        if (data) {
          setMrr(data.mrr || 0)
          setSubscribers(data.totalSubscribers || 0)
          if (data.distribution) {
            setDistribution({
              business: data.distribution.business || 0,
              enterprise: data.distribution.enterprise || 0,
            })
          }
        }
      } catch (err) {
        console.warn('Widget revenue stats fetch error:', err)
      }
    }
    fetchWidgetData()
  }, [])

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-cpcl-navy">Commercial Revenue Ticker</h3>
            <p className="text-[10px] text-slate-400 font-mono">Platform MRR &amp; Monetization</p>
          </div>
        </div>
        <Link
          to="/officer/revenue"
          className="text-xs font-semibold text-cpcl-navy hover:text-cpcl-navy-light flex items-center gap-1 group"
        >
          <span>Analytics</span>
          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 text-xs">
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Monthly MRR</span>
          <p className="text-base font-black text-slate-900 font-mono mt-0.5">
            ₹{mrr.toLocaleString('en-IN')}
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> Live Recurring
          </span>
        </div>

        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Active Subscribers</span>
          <p className="text-base font-black text-cpcl-navy font-mono mt-0.5">
            {subscribers} Vendors
          </p>
          <span className="text-[10px] text-slate-500 font-medium">
            {distribution.business} Business &bull; {distribution.enterprise} Enterprise
          </span>
        </div>
      </div>
    </div>
  )
}
