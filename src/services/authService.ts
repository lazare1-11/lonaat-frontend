// Authentication API service - USING ABSOLUTE URLs ONLY

import { API_BASE_URL } from "@/config/api";

console.log('🔧 authService.ts - API_BASE_URL:', API_BASE_URL);
console.log('🔄 authService.ts - Timestamp:', new Date().toISOString());

// Helper function for API calls with absolute URLs
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const fullUrl = `${API_BASE_URL}${endpoint}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🌐 API CALL:', fullUrl);
  console.log('📍 Base URL:', API_BASE_URL);
  console.log('📍 Endpoint:', endpoint);
  console.log('📋 Method:', options.method || 'GET');
  console.log('🔑 TOKEN EXISTS:', !!token);
  
  if (token) {
    console.log('🔑 TOKEN:', token.substring(0, 50) + '...');
    console.log('🔑 TOKEN LENGTH:', token.length);
  } else {
    console.log('❌ NO TOKEN IN LOCALSTORAGE');
  }
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    console.log('✅ Authorization header added:', `Bearer ${token.substring(0, 30)}...`);
  } else {
    console.log('⚠️ No Authorization header - no token available');
  }
  
  console.log('📋 Final headers:', headers);
  
  const response = await fetch(fullUrl, {
    ...options,
    headers,
    credentials: 'include',
  });
  
  console.log('📊 Response:', response.status, fullUrl);
  return response;
}

export const authService = {
  login: async (email: string, password: string) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔐 AUTH SERVICE LOGIN START');
    console.log('📧 Email:', email);
    
    try {
      const response = await apiCall('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      console.log('✅ LOGIN API RESPONSE SUCCESS');
      console.log('📊 Status:', response.status);
      console.log('📊 Response data:', data);
      
      // Check if token is in response
      if (data && data.token) {
        console.log('🔑 TOKEN FOUND IN RESPONSE');
        console.log('🔑 TOKEN:', data.token);
        
        // Store token in localStorage
        console.log('💾 STORING TOKEN IN LOCALSTORAGE...');
        localStorage.setItem("token", data.token);
        
        // Verify storage
        const storedToken = localStorage.getItem("token");
        console.log('🔍 TOKEN STORAGE VERIFICATION:');
        console.log('🔑 Stored token exists:', !!storedToken);
        console.log('🔑 Tokens match:', storedToken === data.token);
        
        if (storedToken) {
          console.log('✅ TOKEN SUCCESSFULLY STORED IN LOCALSTORAGE');
          console.log('🔑 Token preview:', storedToken.substring(0, 50) + '...');
        } else {
          console.error('❌ TOKEN STORAGE FAILED');
        }
      } else {
        console.error('❌ NO TOKEN IN LOGIN RESPONSE');
        console.error('📊 Response data:', data);
      }
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      return { status: response.status, data };
    } catch (error: any) {
      console.error('❌ LOGIN API ERROR:', error);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      throw error;
    }
  },

  register: async (data: { email: string; password: string; name?: string }) => {
    const response = await apiCall('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { status: response.status, data: await response.json() };
  },

  logout: async () => {
    console.log('🚪 LOGOUT - Clearing token');
    localStorage.removeItem("token");
    console.log('✅ Token cleared from localStorage');
    try {
      await apiCall('/auth/logout', { method: 'POST' });
      console.log('✅ Logout API call successful');
    } catch (error) {
      console.warn('⚠️ Logout API call failed, but token cleared locally');
    }
  },

  me: async () => {
    const response = await apiCall('/api/auth/me', { method: 'GET' });
    const data = await response.json();
    console.log('AUTH ME:', data);
    return { status: response.status, data };
  },

  refresh: async () => {
    const response = await apiCall('/auth/refresh', { method: 'POST' });
    return { status: response.status, data: await response.json() };
  },

  sendVerification: async () => {
    const response = await apiCall('/auth/send-verification', { method: 'POST' });
    return { status: response.status, data: await response.json() };
  },

  verifyEmail: async (token: string) => {
    const response = await apiCall('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
    return { status: response.status, data: await response.json() };
  },

  forgotPassword: async (email: string) => {
    const response = await apiCall('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return { status: response.status, data: await response.json() };
  },

  resetPassword: async (token: string, password: string) => {
    const response = await apiCall('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    });
    return { status: response.status, data: await response.json() };
  },

  // Token persistence utilities
  getToken: () => {
    const token = localStorage.getItem("token");
    console.log('🔑 GET TOKEN FROM LOCALSTORAGE:', token ? token.substring(0, 50) + '...' : 'NULL');
    return token;
  },

  hasToken: () => {
    const hasToken = !!localStorage.getItem("token");
    console.log('🔑 HAS TOKEN CHECK:', hasToken);
    return hasToken;
  },

  removeToken: () => {
    console.log('🗑️ REMOVING TOKEN FROM LOCALSTORAGE');
    localStorage.removeItem("token");
    const tokenRemoved = !localStorage.getItem("token");
    console.log('✅ TOKEN REMOVED:', tokenRemoved);
    return tokenRemoved;
  },

  verifyTokenPersistence: () => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 TOKEN PERSISTENCE VERIFICATION');
    
    const token = localStorage.getItem("token");
    const hasToken = !!token;
    
    console.log('🔑 Token exists:', hasToken);
    if (token) {
      console.log('🔑 Token length:', token.length);
      console.log('🔑 Token preview:', token.substring(0, 50) + '...');
      console.log('🔑 Token format valid:', token.startsWith('eyJ'));
    }
    
    console.log('📊 localStorage available:', typeof Storage !== 'undefined');
    console.log('📊 localStorage size:', JSON.stringify(localStorage).length, 'characters');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    return {
      hasToken,
      token: token,
      localStorageAvailable: typeof Storage !== 'undefined'
    };
  },
};
