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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
