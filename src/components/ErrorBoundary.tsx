import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Top-level crash guard. Renders a minimal fallback instead of a blank page
 * when any child throws during render.
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Unhandled render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 p-8 text-slate-100">
          <div className="max-w-lg space-y-3 rounded-lg border border-red-800 bg-red-950/40 p-6">
            <h1 className="text-xl font-semibold text-red-300">The Codex hit an unexpected error</h1>
            <p className="text-sm text-slate-300">
              Your saved build is untouched. Reload the page to continue; if the problem persists,
              clear the saved build from the ledger sidebar.
            </p>
            <pre className="max-h-40 overflow-auto rounded bg-slate-900 p-3 text-xs text-red-200">
              {this.state.error.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
