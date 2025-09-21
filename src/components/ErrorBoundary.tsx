import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { handleError, ErrorLogger } from '../utils/errorHandling';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  showErrorDetails?: boolean;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorId: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error with context
    const appError = handleError(error, {
      componentStack: errorInfo.componentStack,
      errorBoundary: true,
      errorId: this.state.errorId
    });

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    // In development, log additional debug info
    if (import.meta.env.DEV) {
      console.group('🚨 Error Boundary Caught Error');
      console.error('Error:', error);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null, errorId: null });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleReportError = () => {
    const errorLogs = ErrorLogger.getInstance().getLogs();
    const recentErrors = errorLogs.slice(0, 5);
    
    // Create a simple error report
    const report = {
      errorId: this.state.errorId,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      error: {
        message: this.state.error?.message,
        stack: this.state.error?.stack
      },
      recentErrors: recentErrors.map(e => ({
        type: e.type,
        message: e.message,
        timestamp: e.timestamp
      }))
    };

    // Copy to clipboard for easy sharing
    navigator.clipboard.writeText(JSON.stringify(report, null, 2)).then(() => {
      alert('Error report copied to clipboard. You can share this with our support team.');
    }).catch(() => {
      // Fallback: show the report in a new window
      const reportWindow = window.open('', '_blank');
      if (reportWindow) {
        reportWindow.document.write(`
          <html>
            <head><title>Error Report</title></head>
            <body style="font-family: monospace; padding: 20px;">
              <h2>Error Report</h2>
              <pre>${JSON.stringify(report, null, 2)}</pre>
            </body>
          </html>
        `);
      }
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-black flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            {/* Error Card */}
            <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl border border-red-500/20 p-8 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">Oops! Something went wrong</h1>
                <p className="text-gray-300">
                  We encountered an unexpected error. Don't worry, our team has been notified.
                </p>
              </div>

              {/* Error Details (Development) */}
              {this.props.showErrorDetails && import.meta.env.DEV && this.state.error && (
                <div className="mb-6 text-left">
                  <details className="bg-slate-900/50 rounded-lg p-4 text-sm">
                    <summary className="cursor-pointer text-red-400 font-medium mb-2">
                      Error Details
                    </summary>
                    <div className="text-gray-300 font-mono text-xs space-y-2">
                      <div>
                        <strong>Message:</strong> {this.state.error.message}
                      </div>
                      <div>
                        <strong>Error ID:</strong> {this.state.errorId}
                      </div>
                      {this.state.error.stack && (
                        <div>
                          <strong>Stack:</strong>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap">
                            {this.state.error.stack}
                          </pre>
                        </div>
                      )}
                    </div>
                  </details>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={this.handleRetry}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </button>
                
                <div className="flex gap-3">
                  <button
                    onClick={this.handleGoHome}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-gray-300 font-medium rounded-lg transition-colors duration-200"
                  >
                    <Home className="w-4 h-4" />
                    Home
                  </button>
                  
                  <button
                    onClick={this.handleReportError}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-gray-300 font-medium rounded-lg transition-colors duration-200"
                  >
                    <Bug className="w-4 h-4" />
                    Report
                  </button>
                </div>
                
                <button
                  onClick={this.handleReload}
                  className="w-full text-sm text-gray-400 hover:text-gray-300 transition-colors duration-200"
                >
                  Or reload the page
                </button>
              </div>

              {/* Error ID for Support */}
              {this.state.errorId && (
                <div className="mt-6 pt-6 border-t border-slate-700">
                  <p className="text-xs text-gray-500">
                    Error ID: <code className="text-gray-400">{this.state.errorId}</code>
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;