import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Header } from './components/common/Header'
import { Footer } from './components/common/Footer'
import { Home } from './pages/Home'
import { Auth } from './pages/Auth'
import { Tenders } from './pages/Tenders'
import { TenderDetail } from './pages/TenderDetail'
import { BidWizard } from './pages/BidWizard'
import { MyBids } from './pages/MyBids'
import { OfficerDashboard } from './pages/OfficerDashboard'
import { TenderCreate } from './pages/TenderCreate'
import { BidReviewWorkbench } from './pages/BidReviewWorkbench'
import { AuditLogs } from './pages/AuditLogs'
import { OfficerLogicHelp } from './pages/OfficerLogicHelp'

export const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cpcl-surface">
      <Header />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/tenders" element={<Tenders />} />
          <Route path="/tenders/:id" element={<TenderDetail />} />
          <Route path="/submit-bid/:tenderId" element={<BidWizard />} />
          <Route path="/my-bids" element={<MyBids />} />
          <Route path="/officer" element={<OfficerDashboard />} />
          <Route path="/officer/create-tender" element={<TenderCreate />} />
          <Route path="/officer/review/:bidId" element={<BidReviewWorkbench />} />
          <Route path="/officer/audit" element={<AuditLogs />} />
          <Route path="/officer/logic" element={<OfficerLogicHelp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
