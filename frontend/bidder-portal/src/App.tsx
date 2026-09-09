import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Header } from './components/common/Header'
import { Footer } from './components/common/Footer'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { Home } from './pages/Home'
import { Auth } from './pages/Auth'
import { Tenders } from './pages/Tenders'
import { TenderDetail } from './pages/TenderDetail'
import { BidWizard } from './pages/BidWizard'
import { MyBids } from './pages/MyBids'
import { BidderDashboard } from './pages/BidderDashboard'
import { BidStatus } from './pages/BidStatus'
import { SubscriptionConsole } from './pages/SubscriptionConsole'
import { DebarmentBanner } from './components/common/DebarmentBanner'

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation()

  React.useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cpcl-surface">
      <ScrollToTop />
      <Header />
      <DebarmentBanner />
      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/bidder/login" element={<Auth />} />
          <Route path="/register" element={<Navigate to="/auth" replace />} />
          <Route path="/verify-email" element={<Navigate to="/auth" replace />} />
          <Route path="/email-verified" element={<Navigate to="/auth" replace />} />
          <Route path="/forgot-password" element={<Navigate to="/auth" replace />} />
          <Route path="/reset-password" element={<Navigate to="/auth" replace />} />
          <Route path="/reset-password/:token" element={<Navigate to="/auth" replace />} />
          <Route path="/tenders" element={<Tenders />} />
          <Route path="/tenders/:id" element={<TenderDetail />} />

          {/* Protected Bidder Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><BidderDashboard /></ProtectedRoute>} />
          <Route path="/submit-bid/:tenderId" element={<ProtectedRoute><BidWizard /></ProtectedRoute>} />
          <Route path="/my-bids" element={<ProtectedRoute><MyBids /></ProtectedRoute>} />
          <Route path="/bids/:bidId" element={<ProtectedRoute><BidStatus /></ProtectedRoute>} />
          <Route path="/subscription" element={<ProtectedRoute><SubscriptionConsole /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
