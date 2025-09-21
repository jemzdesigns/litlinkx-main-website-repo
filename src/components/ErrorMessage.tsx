import React from 'react';
import { 
  AlertCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  RefreshCw, 
  X,
  CheckCircle,
  Wifi,
  WifiOff
} from 'lucide-react';
import { AppError, ErrorType } from '../utils/errorHandling';

interface ErrorMessageProps {
  error: AppError;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
  compact?: boolean;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  error,
  onRetry,
  onDismiss,
  className = '',
  compact = false
}) => {
  const getErrorIcon = () => {
    switch (error.type) {
      case ErrorType.NETWORK_ERROR:
      case ErrorType.OFFLINE_ERROR:
        return WifiOff;
      case ErrorType.VALIDATION_ERROR:
        return AlertTriangle;
      case ErrorType.AUTH_ERROR:
      case ErrorType.PERMISSION_ERROR:
        return XCircle;
      case ErrorType.API_ERROR:
      case ErrorType.SERVER_ERROR:
        return AlertCircle;
      default:
        return AlertCircle;
    }
  };

  const getErrorColor = () => {
    switch (error.type) {
      case ErrorType.VALIDATION_ERROR:
        return {
          bg: 'bg-yellow-500/10',
          border: 'border-yellow-500/30',
          text: 'text-yellow-400',
          icon: 'text-yellow-400'
        };
      case ErrorType.NETWORK_ERROR:
      case ErrorType.OFFLINE_ERROR:
        return {
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
          text: 'text-blue-400',
          icon: 'text-blue-400'
        };
      default:
        return {
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          text: 'text-red-400',
          icon: 'text-red-400'
        };
    }
  };

  const Icon = getErrorIcon();
  const colors = getErrorColor();

  if (compact) {
    return (
      <div className={`flex items-center gap-2 p-3 ${colors.bg} ${colors.border} border rounded-lg ${className}`}>
        <Icon className={`w-4 h-4 ${colors.icon} flex-shrink-0`} />
        <span className={`text-sm ${colors.text} flex-grow`}>
          {error.userMessage}
        </span>
        {onRetry && error.retryable && (
          <button
            onClick={onRetry}
            className={`p-1 ${colors.text} hover:scale-110 transition-transform`}
            aria-label="Retry"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`p-1 ${colors.text} hover:scale-110 transition-transform`}
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-xl p-6 ${className}`} role="alert">
      <div className="flex items-start gap-4">
        <Icon className={`w-6 h-6 ${colors.icon} flex-shrink-0 mt-0.5`} />
        
        <div className="flex-grow">
          <h3 className={`font-semibold ${colors.text} mb-1`}>
            {getErrorTitle(error.type)}
          </h3>
          <p className="text-gray-300 text-sm leading-relaxed">
            {error.userMessage}
          </p>
          
          {import.meta.env.DEV && error.message !== error.userMessage && (
            <details className="mt-3">
              <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-300">
                Technical details
              </summary>
              <p className="text-xs text-gray-400 mt-1 font-mono">
                {error.message}
              </p>
            </details>
          )}
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-gray-400 hover:text-gray-300 transition-colors p-1"
            aria-label="Dismiss error"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {onRetry && error.retryable && (
        <div className="mt-4 flex justify-end">
          <button
            onClick={onRetry}
            className={`flex items-center gap-2 px-4 py-2 ${colors.text} border ${colors.border} rounded-lg hover:bg-white/5 transition-colors text-sm font-medium`}
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
        </div>
      )}
    </div>
  );
};

// Success message component for consistency
interface SuccessMessageProps {
  message: string;
  onDismiss?: () => void;
  className?: string;
  compact?: boolean;
}

export const SuccessMessage: React.FC<SuccessMessageProps> = ({
  message,
  onDismiss,
  className = '',
  compact = false
}) => {
  if (compact) {
    return (
      <div className={`flex items-center gap-2 p-3 bg-green-500/10 border-green-500/30 border rounded-lg ${className}`}>
        <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
        <span className="text-sm text-green-400 flex-grow">{message}</span>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="p-1 text-green-400 hover:scale-110 transition-transform"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`bg-green-500/10 border-green-500/30 border rounded-xl p-6 ${className}`} role="alert">
      <div className="flex items-start gap-4">
        <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
        <div className="flex-grow">
          <h3 className="font-semibold text-green-400 mb-1">Success!</h3>
          <p className="text-gray-300 text-sm leading-relaxed">{message}</p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-gray-400 hover:text-gray-300 transition-colors p-1"
            aria-label="Dismiss success message"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

// Connection status indicator
interface ConnectionStatusProps {
  isOnline: boolean;
  wasOffline: boolean;
  className?: string;
}

export const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  isOnline,
  wasOffline,
  className = ''
}) => {
  if (isOnline && !wasOffline) {
    return null; // Don't show when everything is normal
  }

  return (
    <div className={`fixed top-4 right-4 z-50 ${className}`}>
      {isOnline ? (
        <div className="bg-green-500/10 border-green-500/30 border rounded-lg p-3 flex items-center gap-2">
          <Wifi className="w-4 h-4 text-green-400" />
          <span className="text-sm text-green-400 font-medium">Back online</span>
        </div>
      ) : (
        <div className="bg-yellow-500/10 border-yellow-500/30 border rounded-lg p-3 flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-yellow-400" />
          <span className="text-sm text-yellow-400 font-medium">You're offline</span>
        </div>
      )}
    </div>
  );
};

function getErrorTitle(type: ErrorType): string {
  switch (type) {
    case ErrorType.NETWORK_ERROR:
      return 'Connection Problem';
    case ErrorType.API_ERROR:
      return 'Something Went Wrong';
    case ErrorType.VALIDATION_ERROR:
      return 'Please Check Your Input';
    case ErrorType.AUTH_ERROR:
      return 'Sign In Required';
    case ErrorType.PERMISSION_ERROR:
      return 'Access Not Allowed';
    case ErrorType.NOT_FOUND_ERROR:
      return 'Page Not Found';
    case ErrorType.SERVER_ERROR:
      return 'Server Temporarily Down';
    case ErrorType.OFFLINE_ERROR:
      return 'You\'re Offline';
    case ErrorType.TIMEOUT_ERROR:
      return 'Request Taking Too Long';
    default:
      return 'Unexpected Problem';
  }
}