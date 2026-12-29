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
    if (import.meta.env.DEV) {
      console.error('Unhandled render error:', error, info.componentStack);
    }
  }

  render() {
    if (this.state.error) {
      const rawMessage =
        this.state.error.message?.trim() || String(this.state.error) || 'Unknown error';
      const errorMessage =
        rawMessage.length > 2000 ? `${rawMessage.slice(0, 2000)}\n… (truncated)` : rawMessage;
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#060910] p-8 text-[#F3F4F6]">
          <div className="max-w-lg space-y-3 rounded-lg border border-[#CA8A04] bg-[#0B0F19] p-6 shadow-2xl">
            <h1 className="text-xl font-semibold text-[#FACC15]">
              The Codex hit an unexpected error
            </h1>
            <p className="text-sm text-[#CBD5E1]">
              Your saved build is untouched. Reload the page to continue; if the problem persists,
              clear the saved build from the ledger sidebar.
            </p>
            <pre className="max-h-40 overflow-auto rounded border border-[#856414]/50 bg-black p-3 text-xs text-[#FB923C]">
              {errorMessage}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded border border-[#FACC15] bg-[#1B2B5C] px-4 py-2 text-sm font-medium text-[#FACC15] hover:bg-[#1E3A8A]"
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
