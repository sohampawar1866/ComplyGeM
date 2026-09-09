import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Header } from './components/common/Header'
import { Footer } from './components/common/Footer'
import { ProtectedRoute } from './components/common/ProtectedRoute'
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
import { VigilanceConsole } from './pages/VigilanceConsole'
import { RevenueAnalytics } from './pages/RevenueAnalytics'
import { OfficerSetPassword } from './pages/OfficerSetPassword'

export const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cpcl-surface">
      <Header />
      <main className="flex-grow">
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<OfficerAuth />} />
          <Route path="/officer/login" element={<OfficerAuth />} />
          <Route path="/set-password" element={<OfficerSetPassword />} />
          <Route path="/officer/set-password" element={<OfficerSetPassword />} />

          {/* Protected Officer Cockpit Routes */}
          <Route path="/" element={<ProtectedRoute><OfficerDashboard /></ProtectedRoute>} />
          <Route path="/officer" element={<ProtectedRoute><OfficerDashboard /></ProtectedRoute>} />
          <Route path="/officer/dashboard" element={<ProtectedRoute><OfficerDashboard /></ProtectedRoute>} />
          <Route path="/tenders" element={<ProtectedRoute><TenderManagement /></ProtectedRoute>} />
          <Route path="/officer/tenders" element={<ProtectedRoute><TenderManagement /></ProtectedRoute>} />
          <Route path="/tenders/:tenderId/bids" element={<ProtectedRoute><TenderBidList /></ProtectedRoute>} />
          <Route path="/tenders/:tenderId/shortlist" element={<ProtectedRoute><ShortlistPage /></ProtectedRoute>} />
          <Route path="/review/:bidId" element={<ProtectedRoute><BidReviewWorkbench /></ProtectedRoute>} />
          <Route path="/bids/:bidId/report" element={<ProtectedRoute><ComplianceReportDetail /></ProtectedRoute>} />
          <Route path="/create-tender" element={<ProtectedRoute><TenderCreate /></ProtectedRoute>} />
          <Route path="/officer/create-tender" element={<ProtectedRoute><TenderCreate /></ProtectedRoute>} />
          <Route path="/logic" element={<ProtectedRoute><OfficerLogicHelp /></ProtectedRoute>} />
          <Route path="/officer/logic" element={<ProtectedRoute><OfficerLogicHelp /></ProtectedRoute>} />
          <Route path="/audit" element={<ProtectedRoute><AuditLogs /></ProtectedRoute>} />
          <Route path="/officer/audit" element={<ProtectedRoute><AuditLogs /></ProtectedRoute>} />
          <Route path="/vigilance" element={<ProtectedRoute><VigilanceConsole /></ProtectedRoute>} />
          <Route path="/officer/vigilance" element={<ProtectedRoute><VigilanceConsole /></ProtectedRoute>} />
          <Route path="/revenue" element={<ProtectedRoute><RevenueAnalytics /></ProtectedRoute>} />
          <Route path="/officer/revenue" element={<ProtectedRoute><RevenueAnalytics /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
