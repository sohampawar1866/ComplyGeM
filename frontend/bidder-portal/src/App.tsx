import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Header } from './components/common/Header'
import { Footer } from './components/common/Footer'
import { ProtectedRoute } from './components/common/ProtectedRoute'
import { Home } from './pages/Home'
import { Auth } from './pages/Auth'
import { Register } from './pages/Register'
import { EmailVerified } from './pages/EmailVerified'
import { ForgotPassword } from './pages/ForgotPassword'
import { ResetPassword } from './pages/ResetPassword'
import { Tenders } from './pages/Tenders'
import { TenderDetail } from './pages/TenderDetail'
import { BidWizard } from './pages/BidWizard'
import { MyBids } from './pages/MyBids'
import { BidderDashboard } from './pages/BidderDashboard'
import { BidStatus } from './pages/BidStatus'

export const App: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-cpcl-surface">
      <Header />
      <main className="flex-grow">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/bidder/login" element={<Auth />} />
          <Route path="/register" element={<Register />} />
          <Route path="/email-verified" element={<EmailVerified />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/tenders" element={<Tenders />} />
          <Route path="/tenders/:id" element={<TenderDetail />} />

          {/* Protected Bidder Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><BidderDashboard /></ProtectedRoute>} />
          <Route path="/submit-bid/:tenderId" element={<ProtectedRoute><BidWizard /></ProtectedRoute>} />
          <Route path="/my-bids" element={<ProtectedRoute><MyBids /></ProtectedRoute>} />
          <Route path="/bids/:bidId" element={<ProtectedRoute><BidStatus /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
