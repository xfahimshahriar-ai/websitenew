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
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 text-center text-slate-900 dark:bg-[#0A0D12] dark:text-slate-100">
          <h1 className="text-2xl font-bold">কিছু একটি সমস্যা হয়েছে</h1>
          <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            পেজটি পুনরায় লোড করে আবার চেষ্টা করুন। (Something went wrong. Please reload the page.)
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            রিলোড করুন / Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
