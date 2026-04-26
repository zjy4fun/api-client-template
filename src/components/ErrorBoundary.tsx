import React from 'react'

interface ErrorBoundaryState {
  hasError: boolean
  message?: string
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[REACT_ERROR_BOUNDARY]', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="shell">
          <section className="card danger-card">
            <h1>Something went wrong</h1>
            <p>{this.state.message}</p>
            <button onClick={() => window.location.reload()}>Reload</button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
