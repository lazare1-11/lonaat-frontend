import { API_BASE_URL } from '@/config/api';

const BASE_URL = `${API_BASE_URL}/api`;

export async function fetcher(url: string, options: RequestInit = {}) {
  try {
    // Get JWT token from localStorage
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    const res = await fetch(`${BASE_URL}${url}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...(options.headers || {}),
      },
      ...options,
    });

    const text = await res.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Invalid JSON response: ${text}`);
    }

    if (!res.ok) {
      // Handle token expiration/invalid token
      if (res.status === 401) {
        console.warn('🔒 Token expired or invalid - logging out');
        
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
      }
      
      // Log error with request ID for frontend ↔ backend tracing
      console.error('❌ REQUEST FAILED:', {
        requestId: data?.requestId,
        error: data?.error || `HTTP ${res.status}`,
        status: res.status,
        url: url
      });
      
      throw new Error(data?.error || `HTTP ${res.status}`);
    }

    // Check for error in response data
    if (data && data.error) {
      console.error('❌ REQUEST FAILED:', {
        requestId: data?.requestId,
        error: data.error,
        url: url
      });
      throw new Error(data.error);
    }

    return data;
  } catch (err) {
    console.error('❌ FETCH FAILED:', err);
    throw err;
  }
}

// Use centralized API configuration
import { API_BASE_URL } from '@/config/api';
export const API_BASE = API_BASE_URL;

// Pre-configured fetcher for API endpoints
export const apiFetcher = (endpoint: string) => fetcher(`${API_BASE}${endpoint}`);
