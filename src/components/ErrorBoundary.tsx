import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('EcoTrack UI ErrorBoundary caught error:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/dashboard');
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f6f4ee] p-6 text-[#12261c]">
          <div className="max-w-md w-full bg-white border border-[#e7e4dc] rounded-3xl p-8 shadow-sm text-center space-y-5">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#1b5e3c]/10 text-[#1b5e3c] flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-bold tracking-tight">Something went wrong</h1>
              <p className="text-sm text-[#5c6a62] leading-relaxed">
                EcoTrack hit an unexpected issue while displaying this screen. Your saved audits
                remain safe in local storage and cloud sync.
              </p>
              {this.state.errorMessage && (
                <p className="text-xs font-mono bg-[#f6f4ee] border border-[#e7e4dc] rounded-xl px-3 py-2 text-[#47554d] break-words">
                  {this.state.errorMessage}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleGoHome}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f6f4ee] border border-[#e7e4dc] text-sm font-semibold hover:bg-[#ece9e0] transition-colors"
              >
                <Home className="w-4 h-4" />
                Go to Dashboard
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1b5e3c] text-[#c4f153] text-sm font-semibold hover:bg-[#164e32] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reload App
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
