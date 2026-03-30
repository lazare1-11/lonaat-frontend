// Centralized API utility with proper auth and error handling
import { API_BASE_URL } from '@/config/api';

interface FetchOptions extends RequestInit {
  requireAuth?: boolean;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { requireAuth = true, headers = {}, ...restOptions } = options;

  // Build headers
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  // Add auth token if required
  if (requireAuth && typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      requestHeaders['Authorization'] = `Bearer ${token}`;
      console.log('🔑 API Request with token:', endpoint);
    } else {
      console.warn('⚠️ API Request without token:', endpoint);
    }
  }

  // Build full URL
  const url = endpoint.startsWith('http') 
    ? endpoint 
    : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  console.log('📡 API Request:', options.method || 'GET', url);

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers: requestHeaders,
      credentials: 'include',
    });

    console.log('📥 API Response:', response.status, url);

    // Handle non-OK responses
    if (!response.ok) {
      let errorData: any = {};
      let errorText = '';
      let errorMessage = `HTTP ${response.status}`;
      
      try {
        errorText = await response.text();
        
        // Try to parse as JSON
        try {
          errorData = JSON.parse(errorText);
          errorMessage = errorData.error || errorData.message || errorData.details || errorMessage;
        } catch {
          // Not JSON - check if HTML
          if (errorText.startsWith('<!DOCTYPE') || errorText.startsWith('<html')) {
            errorMessage = `Server returned HTML instead of JSON (likely 404 or server error)`;
          } else {
            errorMessage = errorText || errorMessage;
          }
        }
      } catch {
        // Ignore text parsing errors
      }

      // Log FULL error details for debugging
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('❌ API ERROR - FULL DETAILS:');
      console.error('📍 URL:', url);
      console.error('📊 Status:', response.status, response.statusText);
      console.error('📋 Error Data:', errorData);
      console.error('📝 Raw Response:', errorText);
      console.error('🔍 Error Message:', errorMessage);
      console.error('🌐 Request Method:', options.method || 'GET');
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      
      // Create error with full details
      const error: any = new Error(errorMessage);
      error.status = response.status;
      error.statusText = response.statusText;
      error.data = errorData;
      error.url = url;
      throw error;
    }

    // Parse JSON response
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      console.log('✅ API Success:', url);
      return data;
    }

    // Return empty object if no content
    if (response.status === 204) {
      return {} as T;
    }

    // Try to parse as JSON anyway
    try {
      const data = await response.json();
      return data;
    } catch {
      console.warn('⚠️ Response is not JSON:', url);
      return {} as T;
    }
  } catch (error: any) {
    // Log FULL exception details
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ API FETCH EXCEPTION - FULL DETAILS:');
    console.error('📍 URL:', url);
    console.error('🔴 Error Type:', error.name);
    console.error('📝 Error Message:', error.message);
    console.error('📊 Error Status:', error.status);
    console.error('📋 Error Data:', error.data);
    console.error('🔍 Full Error Object:', error);
    console.error('📚 Stack Trace:', error.stack);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    // Return error object instead of throwing - prevents frontend crashes
    return {
      error: true,
      message: error.message || error.data?.error || error.data?.message || 'Request failed',
      status: error.status,
      data: error.data
    } as any;
  }
}

// Convenience methods
export const api = {
  get: <T = any>(endpoint: string, options?: FetchOptions) =>
    apiFetch<T>(endpoint, { ...options, method: 'GET' }),

  post: <T = any>(endpoint: string, data?: any, options?: FetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T = any>(endpoint: string, data?: any, options?: FetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T = any>(endpoint: string, options?: FetchOptions) =>
    apiFetch<T>(endpoint, { ...options, method: 'DELETE' }),

  patch: <T = any>(endpoint: string, data?: any, options?: FetchOptions) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),
};
