import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4">
          <div className="max-w-md border border-[#E4DDD2] bg-white p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-[#1C1714]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#635951]">
              Please refresh the page or return to the homepage to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mt-6 inline-flex min-h-[42px] items-center bg-[#B84A24] px-5 py-2 text-xs font-semibold text-[#FAF7F2] cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
