import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="water-bg flex min-h-screen flex-col items-center justify-center px-6 text-center text-slate-900 dark:text-slate-100">
          <div className="glass-panel max-w-md rounded-2xl p-8">
            <h1 className="text-2xl font-bold">কিছু একটি সমস্যা হয়েছে</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              পেজটি পুনরায় লোড করে আবার চেষ্টা করুন। (Something went wrong. Please reload the page.)
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-glass-primary mt-5 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              রিলোড করুন / Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
