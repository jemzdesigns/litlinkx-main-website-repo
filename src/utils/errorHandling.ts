// Comprehensive Error Handling Utilities
export enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  API_ERROR = 'API_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTH_ERROR = 'AUTH_ERROR',
  PERMISSION_ERROR = 'PERMISSION_ERROR',
  NOT_FOUND_ERROR = 'NOT_FOUND_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  CLIENT_ERROR = 'CLIENT_ERROR',
  OFFLINE_ERROR = 'OFFLINE_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

export interface AppError {
  type: ErrorType;
  message: string;
  userMessage: string;
  code?: string;
  details?: any;
  timestamp: Date;
  stack?: string;
  retryable: boolean;
  context?: Record<string, any>;
}

// Error factory for creating standardized error objects
export class ErrorFactory {
  static createNetworkError(originalError: Error, context?: Record<string, any>): AppError {
    return {
      type: ErrorType.NETWORK_ERROR,
      message: originalError.message,
      userMessage: 'Connection problem. Please check your internet and try again.',
      timestamp: new Date(),
      stack: originalError.stack,
      retryable: true,
      context
    };
  }

  static createAPIError(response: Response, context?: Record<string, any>): AppError {
    const isServerError = response.status >= 500;
    
    return {
      type: ErrorType.API_ERROR,
      message: `API Error: ${response.status} ${response.statusText}`,
      userMessage: isServerError 
        ? 'Our servers are temporarily busy. Please try again in a moment.'
        : 'Something went wrong with your request. Please try again.',
      code: response.status.toString(),
      timestamp: new Date(),
      retryable: isServerError,
      context: {
        ...context,
        status: response.status,
        url: response.url
      }
    };
  }

  static createValidationError(field: string, message: string): AppError {
    return {
      type: ErrorType.VALIDATION_ERROR,
      message: `Input error: ${field} - ${message}`,
      userMessage: message,
      timestamp: new Date(),
      retryable: false,
      context: { field }
    };
  }

  static createOfflineError(): AppError {
    return {
      type: ErrorType.OFFLINE_ERROR,
      message: 'Network connection lost',
      userMessage: 'You\'re offline right now. We\'ll save your progress and sync when you\'re back online.',
      timestamp: new Date(),
      retryable: true
    };
  }

  static createGenericError(error: Error, context?: Record<string, any>): AppError {
    return {
      type: ErrorType.UNKNOWN_ERROR,
      message: error.message,
      userMessage: 'Something unexpected happened. Please try again or contact support if this continues.',
      timestamp: new Date(),
      stack: error.stack,
      retryable: true,
      context
    };
  }
}

// Retry logic with exponential backoff
export class RetryManager {
  static async withRetry<T>(
    operation: () => Promise<T>,
    maxAttempts: number = 3,
    baseDelay: number = 1000,
    maxDelay: number = 10000
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on client errors (4xx) or validation errors
        if (this.isNonRetryableError(error)) {
          throw error;
        }
        
        // Don't wait on last attempt
        if (attempt === maxAttempts) {
          break;
        }
        
        // Exponential backoff with jitter
        const delay = Math.min(
          baseDelay * Math.pow(2, attempt - 1) + Math.random() * 1000,
          maxDelay
        );
        
        await this.delay(delay);
      }
    }
    
    throw lastError!;
  }

  private static isNonRetryableError(error: any): boolean {
    if (error.response?.status) {
      const status = error.response.status;
      return status >= 400 && status < 500; // Client errors
    }
    return false;
  }

  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Error logging service
export class ErrorLogger {
  private static instance: ErrorLogger;
  private logs: AppError[] = [];
  private readonly maxLogs = 100;

  static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger();
    }
    return ErrorLogger.instance;
  }

  log(error: AppError): void {
    // Add to local storage
    this.logs.unshift(error);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Store in localStorage for persistence
    try {
      localStorage.setItem('app_error_logs', JSON.stringify(this.logs.slice(0, 20)));
    } catch (e) {
      console.warn('Failed to store error logs in localStorage');
    }

    // Console logging in development
    if (import.meta.env.DEV) {
      console.group(`🚨 ${error.type}: ${error.message}`);
      console.log('User Message:', error.userMessage);
      console.log('Timestamp:', error.timestamp);
      console.log('Context:', error.context);
      if (error.stack) console.log('Stack:', error.stack);
      console.groupEnd();
    }

    // In production, send to logging service
    if (import.meta.env.PROD && error.type !== ErrorType.VALIDATION_ERROR) {
      this.sendToLoggingService(error).catch(() => {
        // Silently fail if logging service is unavailable
      });
    }
  }

  private async sendToLoggingService(error: AppError): Promise<void> {
    // Implement your logging service integration here
    // Examples: Sentry, LogRocket, DataDog, etc.
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          level: 'error',
          message: error.message,
          userMessage: error.userMessage,
          type: error.type,
          timestamp: error.timestamp,
          context: error.context,
          userAgent: navigator.userAgent,
          url: window.location.href
        })
      });
    } catch (logError) {
      // Logging failed, but we don't want to throw
      console.warn('Failed to send error to logging service:', logError);
    }
  }

  getLogs(): AppError[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
    try {
      localStorage.removeItem('app_error_logs');
    } catch (e) {
      console.warn('Failed to clear error logs from localStorage');
    }
  }
}

// Global error handler
export const handleError = (error: any, context?: Record<string, any>): AppError => {
  let appError: AppError;

  if (error.name === 'TypeError' && error.message.includes('fetch')) {
    appError = ErrorFactory.createNetworkError(error, context);
  } else if (error.response) {
    appError = ErrorFactory.createAPIError(error.response, context);
  } else if (error instanceof Error) {
    appError = ErrorFactory.createGenericError(error, context);
  } else {
    appError = ErrorFactory.createGenericError(new Error(String(error)), context);
  }

  ErrorLogger.getInstance().log(appError);
  return appError;
};