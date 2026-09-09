import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, ExternalLink, MapPin, Phone, Mail, FileCheck, Lock } from 'lucide-react'

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#001428] text-slate-300 pt-16 pb-12 border-t border-slate-800 snap-start">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Tier 1: Partner Portals & Government Ecosystem */}
        <div className="border-b border-slate-800/80 pb-10 mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-slate-400 text-center mb-6">
            Integrated Public Procurement &amp; Statutory Compliance Ecosystem
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 opacity-85 grayscale hover:grayscale-0 transition-all duration-300">
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
              <img src="/assets/logos/cpcl-logo.png" alt="CPCL" className="h-8 w-auto bg-white p-1 rounded" />
              <span className="text-xs font-semibold text-white">CPCL Manali</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
              <img src="/assets/logos/gem-logo.svg" alt="GeM" className="h-7 w-auto bg-white p-1 rounded" />
              <span className="text-xs font-semibold text-white">GeM Portal</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
              <img src="/assets/logos/cppp-logo.png" alt="CPPP" className="h-7 w-auto bg-white p-1 rounded" />
              <span className="text-xs font-semibold text-white">CPPP India</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
              <img src="/assets/logos/gepnic-logo.png" alt="GEPNIC" className="h-7 w-auto bg-white p-1 rounded" />
              <span className="text-xs font-semibold text-white">GePNIC NIC</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
              <img src="/assets/logos/india-gov-logo.png" alt="India.gov.in" className="h-6 w-auto bg-white p-1 rounded" />
              <span className="text-xs font-semibold text-white">india.gov.in</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
              <img src="/assets/logos/tn-gov-logo.png" alt="Tamil Nadu Government" className="h-8 w-auto bg-white p-1 rounded" />
              <span className="text-xs font-semibold text-white">TN Govt</span>
            </div>
          </div>
        </div>

        {/* Tier 2: Footer Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Column 1: Refinery Authority Details */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/assets/logos/cpcl-logo.png" alt="CPCL" className="h-9 w-auto bg-white p-1 rounded-lg" />
              <div>
                <h4 className="text-white font-bold tracking-tight text-base">
                  Chennai Petroleum Corp Ltd
                </h4>
                <p className="text-xs text-cpcl-saffron font-mono">A Group Company of IndianOil</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              CPCL Manali Refinery operates at 10.5 MMTPA refining capacity in Chennai, Tamil Nadu. ComplyGeM automates rigorous bid qualification across GFR Rule 144(xi), Public Procurement (Preference to Make in India), and MSME Sambandh policies.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>MoPNG Verified CPSE Entity</span>
            </div>
          </div>

          {/* Column 2: Bidder Portal Navigation */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase font-mono mb-4 border-l-2 border-cpcl-saffron pl-2.5">
              Bidder Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Bidder Portal Home
                </Link>
              </li>
              <li>
                <Link to="/tenders" className="hover:text-white transition-colors">
                  Active CPCL Tenders Catalog
                </Link>
              </li>
              <li>
                <Link to="/my-bids" className="hover:text-white transition-colors">
                  My Submissions &amp; Status
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-white transition-colors">
                  Bidder Account Sign In
                </Link>
              </li>
              <li className="pt-2 border-t border-slate-800">
                <a
                  href={import.meta.env.VITE_OFFICER_PORTAL_URL || 'http://localhost:5174/'}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition-colors font-mono text-[11px]"
                >
                  <Lock className="w-3 h-3 text-slate-400" />
                  <span>CPCL Officer / Internal Portal &rarr;</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Statutory & Compliance Policies */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase font-mono mb-4 border-l-2 border-cpcl-red pl-2.5">
              Statutory Guidelines
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>GFR Rule 144(xi) Land Border Policy</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>Make in India (MII) Local Content &ge; 50%</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>MSME Sambandh 25% Procurement Order</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>ICAI UDIN Mandatory Validation</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>Integrity Pact &amp; Vigilance Clearance</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Manali Refinery Secretariat */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase font-mono mb-4 border-l-2 border-slate-500 pl-2.5">
              Refinery Contact
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <span>
                  Chennai Petroleum Corporation Limited, Manali Complex, Chennai, Tamil Nadu - 600 068
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-300 shrink-0" />
                <span>+91 44 2594 4000 / 4100</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-300 shrink-0" />
                <span>procurement.tender@cpcl.co.in</span>
              </div>
              <div className="pt-2">
                <a
                  href="https://cpcl.co.in"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-cpcl-saffron hover:underline text-xs"
                >
                  <span>Official CPCL Corporate Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Tier 3: Bottom Copyright & SIH Attribution */}
        <div className="border-t border-slate-800/80 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4 text-center md:text-left">
          <div>
            &copy; 2026 Chennai Petroleum Corporation Limited. Developed for Smart India Hackathon (SIH 2026) Problem Statement #26100.
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 sm:gap-4 text-[11px] font-mono">
            <span className="text-slate-400">Integrated with Government e-Marketplace (GeM) &amp; CPPP</span>
            <span className="text-slate-700 hidden sm:inline">|</span>
            <span className="text-emerald-400">System Status: OPERATIONAL</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
