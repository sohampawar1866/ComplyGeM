import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, ExternalLink, MapPin, Phone, Mail, FileCheck, Lock } from 'lucide-react'

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#001428] text-slate-300 pt-14 pb-10 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          {/* Column 1: Refinery Authority Details */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img src="/assets/logos/cpcl-logo.png" alt="CPCL" className="h-9 w-auto bg-white p-1 rounded-lg" />
              <div>
                <h4 className="text-white font-bold tracking-tight text-base">
                  Chennai Petroleum Corp Ltd
                </h4>
                <p className="text-xs text-cpcl-saffron font-mono">Procurement &amp; Contracts Directorate</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Supervisory console for automated bid evaluation, discrepancy resolution, and qualification order execution across CPCL Manali Refinery solicitations.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Internal CPSE Officer Network</span>
            </div>
          </div>

          {/* Column 2: Officer Portal Navigation */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase font-mono mb-4 border-l-2 border-cpcl-saffron pl-2.5">
              Directorate Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Procurement Officer Cockpit
                </Link>
              </li>
              <li>
                <Link to="/logic" className="hover:text-white transition-colors">
                  Evaluation Rules &amp; Simulator
                </Link>
              </li>
              <li>
                <Link to="/create-tender" className="hover:text-white transition-colors">
                  Create New Tender Notice
                </Link>
              </li>
              <li>
                <Link to="/audit" className="hover:text-white transition-colors">
                  Official Audit Trail
                </Link>
              </li>
              <li className="pt-2 border-t border-slate-800">
                <a
                  href={import.meta.env.VITE_BIDDER_PORTAL_URL || 'http://localhost:5173/'}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white inline-flex items-center gap-1.5 transition-colors font-mono text-[11px]"
                >
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                  <span>Public Bidder Portal &rarr;</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Statutory Policy Framework */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase font-mono mb-4 border-l-2 border-cpcl-red pl-2.5">
              Statutory Framework
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>GFR Rule 144(xi) Land Border Orders</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>Make in India (MII) Preference Order</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>MSME Public Procurement Policy 2012</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-cpcl-saffron shrink-0" />
                <span>ICAI UDIN Statutory Gazette</span>
              </li>
            </ul>
          </div>

          {/* Column 4: System Administration & Contact */}
          <div>
            <h4 className="text-white text-sm font-semibold tracking-wider uppercase font-mono mb-4 border-l-2 border-slate-500 pl-2.5">
              Refinery Contact
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                <span>
                  Procurement Directorate, CPCL Manali Complex, Chennai, Tamil Nadu - 600 068
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-300 shrink-0" />
                <span>Internal Extn: 4100 / 4000</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-300 shrink-0" />
                <span>officer.procure@cpcl.co.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-slate-800/80 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4 text-center md:text-left">
          <div>
            &copy; 2026 Chennai Petroleum Corporation Limited. Internal Evaluation System.
          </div>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 sm:gap-4 text-[11px] font-mono">
            <span className="text-slate-400">Secure Directorate Network &bull; Integrity Verified</span>
            <span className="text-slate-700 hidden sm:inline">|</span>
            <span className="text-emerald-400">System Status: SECURE</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
