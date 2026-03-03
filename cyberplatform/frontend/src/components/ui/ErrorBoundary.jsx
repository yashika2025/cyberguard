import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', minHeight: 300, padding: 40, textAlign: 'center',
          background: 'rgba(255,59,107,0.04)', border: '1px solid rgba(255,59,107,0.15)',
          borderRadius: 16, margin: 24,
        }}>
          <AlertTriangle size={36} color="#ff3b6b" style={{ marginBottom: 16 }} />
          <h3 style={{ fontFamily: 'Bebas Neue', fontSize: 22, color: '#e8edf5', letterSpacing: '0.05em', marginBottom: 10 }}>
            SOMETHING WENT WRONG
          </h3>
          <p style={{ fontSize: 13, color: '#4a5568', marginBottom: 24, maxWidth: 360, lineHeight: 1.6 }}>
            This section encountered an error. Your data is safe — try refreshing the page.
          </p>
          <button
            onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload() }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 10, background: 'rgba(255,59,107,0.15)', border: '1px solid rgba(255,59,107,0.3)', color: '#ff7096', cursor: 'pointer', fontSize: 13, fontFamily: 'Outfit,sans-serif' }}
          >
            <RefreshCw size={14} /> Reload Page
          </button>
          {process.env.NODE_ENV === 'development' && (
            <details style={{ marginTop: 20, textAlign: 'left', maxWidth: 500 }}>
              <summary style={{ fontSize: 11, color: '#4a5568', cursor: 'pointer', fontFamily: 'JetBrains Mono' }}>Error details</summary>
              <pre style={{ fontSize: 10, color: '#ff7096', marginTop: 8, background: 'rgba(0,0,0,0.3)', padding: 12, borderRadius: 8, overflow: 'auto' }}>
                {this.state.error?.toString()}
              </pre>
            </details>
          )}
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary
