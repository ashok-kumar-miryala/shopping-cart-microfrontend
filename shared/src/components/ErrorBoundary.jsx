import React from 'react';

/**
 * Error Boundary Component
 *
 * Catches JavaScript errors in child components.
 * Benefits:
 * - Prevents white screen of death
 * - Graceful error handling
 * - User-friendly error messages
 * - Can be used globally or per-module
 *
 * Why shared?
 * - All modules need error boundaries
 * - Consistent error handling
 * - Single implementation
 */

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    // Log to error reporting service
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '20px',
            margin: '20px',
            border: '2px solid #ff6b6b',
            borderRadius: '8px',
            backgroundColor: '#ffe0e0',
          }}
        >
          <h2 style={{ color: '#c92a2a' }}>⚠️ Something Went Wrong</h2>
          <p>We encountered an error. Please try refreshing the page.</p>

          {process.env.NODE_ENV === 'development' && (
            <details
              style={{
                marginTop: '10px',
                padding: '10px',
                backgroundColor: '#f8f9fa',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              <summary>Error Details (Dev Only)</summary>
              <pre
                style={{
                  marginTop: '10px',
                  overflow: 'auto',
                  fontSize: '12px',
                }}
              >
                {this.state.error?.toString()}
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
          )}

          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '10px',
              padding: '10px 20px',
              backgroundColor: '#ff6b6b',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
