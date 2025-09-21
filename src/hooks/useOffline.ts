import { useState, useEffect } from 'react';
import { ErrorFactory, ErrorLogger } from '../utils/errorHandling';

interface OfflineState {
  isOnline: boolean;
  isOffline: boolean;
  wasOffline: boolean;
}

export const useOffline = () => {
  const [state, setState] = useState<OfflineState>({
    isOnline: navigator.onLine,
    isOffline: !navigator.onLine,
    wasOffline: false
  });

  useEffect(() => {
    const handleOnline = () => {
      setState(prev => ({
        isOnline: true,
        isOffline: false,
        wasOffline: prev.isOffline
      }));
    };

    const handleOffline = () => {
      setState({
        isOnline: false,
        isOffline: true,
        wasOffline: false
      });

      // Log offline event
      const offlineError = ErrorFactory.createOfflineError();
      ErrorLogger.getInstance().log(offlineError);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check connection on mount
    if (!navigator.onLine && state.isOnline) {
      handleOffline();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return state;
};

// Hook for handling offline-first operations
export const useOfflineFirst = <T>(
  key: string,
  fetcher: () => Promise<T>,
  options: {
    staleTime?: number;
    maxRetries?: number;
  } = {}
) => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const { isOffline } = useOffline();
  
  const { staleTime = 5 * 60 * 1000, maxRetries = 3 } = options; // 5 minutes default

  useEffect(() => {
    const loadData = async () => {
      try {
        // Try to get cached data first
        const cachedData = getCachedData<T>(key);
        
        if (cachedData && (isOffline || !isStale(cachedData.timestamp, staleTime))) {
          setData(cachedData.data);
          setLoading(false);
          
          // If offline, don't try to fetch fresh data
          if (isOffline) {
            return;
          }
        }

        // Fetch fresh data
        const freshData = await fetcher();
        setData(freshData);
        setCachedData(key, freshData);
        setError(null);
      } catch (err) {
        const cachedData = getCachedData<T>(key);
        
        if (cachedData) {
          // Use stale data if available
          setData(cachedData.data);
          setError(null);
        } else {
          setError(err as Error);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [key, isOffline, fetcher, staleTime]);

  return { data, error, loading, isOffline };
};

// Utility functions for caching
const getCachedData = <T>(key: string): { data: T; timestamp: number } | null => {
  try {
    const cached = localStorage.getItem(`cache_${key}`);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
};

const setCachedData = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(`cache_${key}`, JSON.stringify({
      data,
      timestamp: Date.now()
    }));
  } catch {
    // Storage quota exceeded or unavailable
  }
};

const isStale = (timestamp: number, staleTime: number): boolean => {
  return Date.now() - timestamp > staleTime;
};