import React from 'react';
import { AlertCircle, XCircle } from 'lucide-react';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onDismiss?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = 'Error',
  message,
  onDismiss,
}) => (
  <div className="bg-gradient-to-r from-red-900/20 to-red-800/20 border border-red-600/50 rounded-2xl p-5 mb-4 backdrop-blur-sm">
    <div className="flex items-start">
      <AlertCircle className="w-6 h-6 text-red-400 mr-4 mt-0.5 flex-shrink-0" />
      <div className="flex-1">
        <h3 className="font-bold text-red-300">{title}</h3>
        <p className="text-red-200 text-sm mt-2 leading-relaxed">{message}</p>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-red-400 hover:text-red-300 ml-3 transition-colors"
        >
          <XCircle className="w-5 h-5" />
        </button>
      )}
    </div>
  </div>
);

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 to-gray-800 p-4">
          <div className="max-w-md">
            <ErrorMessage
              title="Something went wrong"
              message={this.state.error?.message || 'An unexpected error occurred'}
              onDismiss={() => this.setState({ hasError: false, error: null })}
            />
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
