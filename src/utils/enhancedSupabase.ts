// Enhanced Supabase client with error handling and offline support
import { supabase } from '../lib/supabase';
import { handleError, RetryManager, ErrorFactory, ErrorType } from './errorHandling';

// Enhanced API wrapper with error handling
export class EnhancedSupabaseClient {
  static async withErrorHandling<T>(
    operation: () => Promise<{ data: T | null; error: any }>,
    context?: Record<string, any>
  ): Promise<T> {
    try {
      const result = await RetryManager.withRetry(async () => {
        const { data, error } = await operation();
        
        if (error) {
          // Map Supabase errors to our error types
          throw this.mapSupabaseError(error);
        }
        
        return data;
      }, 3, 1000, 5000);
      
      return result as T;
    } catch (error) {
      const appError = handleError(error, context);
      throw appError;
    }
  }

  private static mapSupabaseError(supabaseError: any): Error {
    const error = new Error(supabaseError.message || 'Database operation failed');
    
    // Add status code for better error handling
    if (supabaseError.code) {
      (error as any).status = this.getStatusFromCode(supabaseError.code);
    }
    
    return error;
  }

  private static getStatusFromCode(code: string): number {
    // Map common Supabase error codes to HTTP status codes
    const codeMap: Record<string, number> = {
      'PGRST116': 404, // Not found
      'PGRST301': 400, // Bad request
      '23505': 409,    // Unique constraint violation
      '23503': 409,    // Foreign key violation
      '42501': 403,    // Insufficient privilege
    };
    
    return codeMap[code] || 500;
  }
}

// Enhanced database operations
export const enhancedInsertInvestorInquiry = async (data: any) => {
  return EnhancedSupabaseClient.withErrorHandling(
    () => supabase
      .from('investor_inquiries')
      .insert([data])
      .select(),
    { operation: 'insertInvestorInquiry', data }
  );
};

export const enhancedInsertVenueInquiry = async (data: any) => {
  return EnhancedSupabaseClient.withErrorHandling(
    () => supabase
      .from('venue_inquiries')
      .insert([data])
      .select(),
    { operation: 'insertVenueInquiry', data }
  );
};

export const enhancedInsertContactSubmission = async (data: any) => {
  return EnhancedSupabaseClient.withErrorHandling(
    () => supabase
      .from('contact_submissions')
      .insert([data])
      .select(),
    { operation: 'insertContactSubmission', data }
  );
};

export const enhancedInsertLitBandPreOrder = async (data: any) => {
  return EnhancedSupabaseClient.withErrorHandling(
    () => supabase
      .from('litband_preorders')
      .insert([data])
      .select(),
    { operation: 'insertLitBandPreOrder', data }
  );
};

export const enhancedGetFaqs = async (filters?: any) => {
  return EnhancedSupabaseClient.withErrorHandling(
    async () => {
      let query = supabase
        .from('faqs')
        .select('*')
        .eq('status', 'approved')
        .order('helpful_count', { ascending: false });

      if (filters?.search) {
        query = query.textSearch('question', filters.search);
      }

      if (filters?.category && filters.category !== 'All') {
        query = query.eq('category', filters.category);
      }

      if (filters?.limit) {
        query = query.limit(filters.limit);
      }

      return await query;
    },
    { operation: 'getFaqs', filters }
  );
};

// Offline-first data fetching
export const withOfflineSupport = <T>(
  key: string,
  fetcher: () => Promise<T>,
  options: {
    staleTime?: number;
    cacheTime?: number;
  } = {}
) => {
  const { staleTime = 5 * 60 * 1000, cacheTime = 24 * 60 * 60 * 1000 } = options;

  return async (): Promise<T> => {
    const cacheKey = `offline_${key}`;
    
    try {
      // Try to fetch fresh data
      const data = await fetcher();
      
      // Cache the successful result
      try {
        localStorage.setItem(cacheKey, JSON.stringify({
          data,
          timestamp: Date.now()
        }));
      } catch (e) {
        // Storage quota exceeded - that's okay
      }
      
      return data;
    } catch (error) {
      // If network request fails, try to use cached data
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          
          // Use cached data if it's not too old
          if (Date.now() - timestamp < cacheTime) {
            console.warn('Using cached data due to network error');
            return data;
          }
        }
      } catch (cacheError) {
        // Cache read failed, continue with original error
      }
      
      throw error;
    }
  };
};