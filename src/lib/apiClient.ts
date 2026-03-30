/**
 * Global API Client for all backend requests
 * Handles authentication, token management, and error handling
 */

import { API_BASE_URL as BASE_URL } from '@/config/api';

const API_BASE_URL = `${BASE_URL}/api`;

export const apiClient = async (url: string, options: any = {}) => {
  // Get token from localStorage
  const token = typeof window !== 'undefined' ? localStorage.getItem("token") : null;

  const fullUrl = `${API_BASE_URL}${url}`;
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🌐 API CALL:', fullUrl);
  console.log('📍 Base URL:', API_BASE_URL);
  console.log('📍 Endpoint:', url);
  console.log('🔑 Token exists:', !!token);
  console.log('📋 Method:', options.method || 'GET');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  try {
    const res = await fetch(fullUrl, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: token ? `Bearer ${token}` : "",
        ...options.headers
      },
      credentials: "include"
    });

    console.log('📊 API CLIENT RESPONSE:', res.status, url);

    // Handle 401 Unauthorized - redirect to login
    if (res.status === 401) {
      console.warn('⚠️ 401 Unauthorized - Clearing token and redirecting to login');
      if (typeof window !== 'undefined') {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
      return null;
    }

    // Handle other error statuses
    if (!res.ok) {
      let errorData: any = { error: 'Unknown error' };
      let errorText = '';
      
      try {
        errorText = await res.text();
        errorData = JSON.parse(errorText);
      } catch (parseError) {
        errorData = { error: errorText || `HTTP ${res.status}` };
      }
      
      // Log FULL error details for debugging
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('❌ API CLIENT ERROR - FULL DETAILS:');
      console.error('📍 URL:', url);
      console.error('📊 Status:', res.status, res.statusText);
      console.error('📋 Error Data:', errorData);
      console.error('📝 Raw Response:', errorText);
      console.error('🔍 Error Message:', errorData.error || errorData.message || errorData.details);
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      
      // Extract the most specific error message available
      const errorMessage = errorData.error || errorData.message || errorData.details || errorText || `Request failed with status ${res.status}`;
      
      // Throw error with full details
      const error: any = new Error(errorMessage);
      error.status = res.status;
      error.statusText = res.statusText;
      error.data = errorData;
      error.url = url;
      throw error;
    }

    const data = await res.json();
    console.log('✅ API CLIENT SUCCESS:', url);
    return data;

  } catch (error: any) {
    // Log FULL exception details
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('❌ API CLIENT EXCEPTION - FULL DETAILS:');
    console.error('📍 URL:', url);
    console.error('🔴 Error Type:', error.name);
    console.error('📝 Error Message:', error.message);
    console.error('📊 Error Status:', error.status);
    console.error('📋 Error Data:', error.data);
    console.error('🔍 Full Error Object:', error);
    console.error('📚 Stack Trace:', error.stack);
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    throw error;
  }
};

// Convenience methods
export const apiGet = (url: string) => apiClient(url, { method: 'GET' });

export const apiPost = (url: string, body: any) => apiClient(url, {
  method: 'POST',
  body: JSON.stringify(body)
});

export const apiPut = (url: string, body: any) => apiClient(url, {
  method: 'PUT',
  body: JSON.stringify(body)
});

export const apiDelete = (url: string) => apiClient(url, { method: 'DELETE' });
