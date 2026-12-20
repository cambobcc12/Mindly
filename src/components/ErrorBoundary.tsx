import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected application error.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let readable = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          readable = `${parsed.error} (${parsed.operationType || 'operation'})`;
        }
      } catch {
        // Keep original message
      }

      return (
        <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] flex items-center justify-center px-6 py-12">
          <div className="max-w-lg w-full rounded-3xl surface-card bg-white p-8">
            <h1 className="text-2xl font-bold mb-3">
              មានបញ្ហាបច្ចេកទេស · Something went wrong
            </h1>
            <p className="text-sm text-[var(--color-ink-secondary)] mb-6 leading-relaxed">
              {readable}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-hd-primary px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              ផ្ទុកទំព័រឡើងវិញ · Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
