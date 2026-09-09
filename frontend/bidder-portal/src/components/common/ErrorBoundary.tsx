import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertCircle, RotateCcw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  }

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Bidder Portal component error:', error, errorInfo)
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleGoHome = () => {
    window.location.href = '/'
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 max-w-md w-full text-center shadow-subtle space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-blue-50 text-cpcl-navy mx-auto flex items-center justify-center border border-blue-100 shadow-sm">
              <AlertCircle className="w-8 h-8" />
            </div>

            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400 font-semibold block mb-1">
                Chennai Petroleum Corporation Limited (CPCL)
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                Something went wrong
              </h1>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                We encountered an unexpected issue while displaying this page. Please refresh the page or return to the main portal.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-cpcl-navy text-white rounded-full px-6 py-2.5 text-xs font-semibold hover:bg-cpcl-navy/90 transition-all shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Refresh Page
              </button>
              <button
                onClick={this.handleGoHome}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 rounded-full px-6 py-2.5 text-xs font-semibold hover:bg-slate-50 transition-all shadow-sm"
              >
                <Home className="w-3.5 h-3.5" />
                Return to Home
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
