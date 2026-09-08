import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Header } from './components/common/Header'
import { Footer } from './components/common/Footer'
import { OfficerDashboard } from './pages/OfficerDashboard'
import { BidReviewWorkbench } from './pages/BidReviewWorkbench'
import { TenderCreate } from './pages/TenderCreate'
import { OfficerLogicHelp } from './pages/OfficerLogicHelp'
import { AuditLogs } from './pages/AuditLogs'
import { OfficerAuth } from './pages/OfficerAuth'
import { TenderManagement } from './pages/TenderManagement'
import { TenderBidList } from './pages/TenderBidList'
import { ShortlistPage } from './pages/ShortlistPage'
import { ComplianceReportDetail } from './pages/ComplianceReportDetail'
import { OfficerSetPassword } from './pages/OfficerSetPassword'

export const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cpcl-surface">
      <Header />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<OfficerDashboard />} />
          <Route path="/officer" element={<OfficerDashboard />} />
          <Route path="/officer/dashboard" element={<OfficerDashboard />} />
          <Route path="/tenders" element={<TenderManagement />} />
          <Route path="/officer/tenders" element={<TenderManagement />} />
          <Route path="/tenders/:tenderId/bids" element={<TenderBidList />} />
          <Route path="/tenders/:tenderId/shortlist" element={<ShortlistPage />} />
          <Route path="/review/:bidId" element={<BidReviewWorkbench />} />
          <Route path="/bids/:bidId/report" element={<ComplianceReportDetail />} />
          <Route path="/create-tender" element={<TenderCreate />} />
          <Route path="/officer/create-tender" element={<TenderCreate />} />
          <Route path="/logic" element={<OfficerLogicHelp />} />
          <Route path="/officer/logic" element={<OfficerLogicHelp />} />
          <Route path="/audit" element={<AuditLogs />} />
          <Route path="/officer/audit" element={<AuditLogs />} />
          <Route path="/login" element={<OfficerAuth />} />
          <Route path="/officer/login" element={<OfficerAuth />} />
          <Route path="/set-password" element={<OfficerSetPassword />} />
          <Route path="/officer/set-password" element={<OfficerSetPassword />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
