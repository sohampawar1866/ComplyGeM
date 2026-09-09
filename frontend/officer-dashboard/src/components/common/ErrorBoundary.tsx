import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in Officer Dashboard component tree:', error, errorInfo)
    this.setState({ error, errorInfo })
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
        <div className="min-h-screen bg-cpcl-surface flex items-center justify-center p-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 max-w-lg w-full text-center shadow-subtle space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center border border-amber-200 shadow-sm">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-cpcl-navy/70 font-semibold block mb-1">
                ComplyGeM Officer Console
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-cpcl-navy-dark">
                Application Rendering Interrupted
              </h1>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                An unexpected interface issue occurred while loading this view. The rest of the platform remains operative.
              </p>
            </div>

            {this.state.error && (
              <div className="text-left bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs font-mono text-slate-600 overflow-x-auto max-h-36">
                <span className="font-bold text-cpcl-red block mb-1">Error Diagnostic:</span>
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-cpcl-navy text-white rounded-full px-6 py-2.5 text-xs font-semibold hover:bg-cpcl-navy-light transition-all shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reload Application
              </button>
              <button
                onClick={this.handleGoHome}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-200 rounded-full px-6 py-2.5 text-xs font-semibold hover:bg-slate-50 transition-all shadow-sm"
              >
                <Home className="w-3.5 h-3.5" />
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
