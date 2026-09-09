import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { AuthProvider } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { DebarmentProvider } from './context/DebarmentContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DebarmentProvider>
          <SocketProvider>
            <App />
          </SocketProvider>
        </DebarmentProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
