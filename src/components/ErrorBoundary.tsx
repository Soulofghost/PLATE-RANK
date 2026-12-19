import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected display error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('PlateRank UI error boundary caught:', error);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: '' });
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const isChunkError = /dynamically imported module|ChunkLoadError|Loading chunk/i.test(
        this.state.message,
      );
      return (
        <div className="min-h-dvh bg-bg text-ink-primary flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-card border border-border-subtle bg-bg-surface p-6 text-center space-y-4">
            <div className="mx-auto h-11 w-11 rounded-full bg-accent-coral/15 border border-accent-coral/30 flex items-center justify-center text-accent-coral">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold tracking-tight">Something went wrong</h1>
              <p className="text-xs text-ink-secondary leading-relaxed">
                {isChunkError
                  ? 'A fresh update is ready—tap Reload PlateRank to continue.'
                  : this.state.message}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2">
              {!isChunkError && (
                <button
                  type="button"
                  onClick={this.handleRetry}
                  className="inline-flex items-center justify-center gap-2 rounded-control border border-border-subtle bg-bg text-ink-primary font-medium text-sm px-4 min-h-[42px] hover:bg-bg-elevated transition-colors"
                >
                  Try again
                </button>
              )}
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center gap-2 rounded-control bg-accent-lime text-bg font-semibold text-sm px-4 min-h-[42px] hover:bg-accent-lime/90 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                Reload PlateRank
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
