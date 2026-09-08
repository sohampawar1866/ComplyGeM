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

export const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cpcl-surface">
      <Header />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<OfficerDashboard />} />
          <Route path="/review/:bidId" element={<BidReviewWorkbench />} />
          <Route path="/create-tender" element={<TenderCreate />} />
          <Route path="/logic" element={<OfficerLogicHelp />} />
          <Route path="/audit" element={<AuditLogs />} />
          <Route path="/login" element={<OfficerAuth />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
