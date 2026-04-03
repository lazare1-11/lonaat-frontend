"use client";

import { API_BASE_URL } from "@/config/api";
import { useState, useEffect } from "react";

export default function CrossBrowserTestPage() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [browserInfo, setBrowserInfo] = useState<any>({});
  const [authStatus, setAuthStatus] = useState<any>({});

  useEffect(() => {
    // Collect browser information
    const info = {
      userAgent: navigator.userAgent,
      language: navigator.language,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      platform: navigator.platform,
      localStorage: typeof Storage !== 'undefined',
      sessionStorage: typeof Storage !== 'undefined',
    };
    setBrowserInfo(info);
    
    // Check current authentication status
    const token = localStorage.getItem('token');
    const cookies = document.cookie;
    setAuthStatus({
      hasToken: !!token,
      tokenPreview: token ? token.substring(0, 50) + '...' : null,
      cookies: cookies,
      cookieCount: cookies.split(';').length,
    });
  }, []);

  const addResult = (test: string, status: 'success' | 'error' | 'warning', message: string, details?: any) => {
    setTestResults(prev => [...prev, { 
      test, 
      status, 
      message, 
      details,
      timestamp: new Date().toISOString() 
    }]);
  };

  const clearAllAuthData = () => {
    localStorage.removeItem('token');
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    setAuthStatus({
      hasToken: false,
      tokenPreview: null,
      cookies: '',
      cookieCount: 0,
    });
    addResult('Clear Auth Data', 'success', 'All authentication data cleared');
  };

  const runCrossBrowserTests = async () => {
    setTestResults([]);
    addResult('Cross-Browser Test Suite', 'success', 'Starting comprehensive authentication tests');

    // Test 1: API Connectivity
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      addResult('API Connectivity', response.ok ? 'success' : 'error', 
        `Status: ${response.status}`, { url: `${API_BASE_URL}/health` });
    } catch (error) {
      addResult('API Connectivity', 'error', `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    // Test 2: Login with Token Storage
    try {
      const loginResponse = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'lonaat64@gmail.com', password: 'Far@el11' })
      });
      
      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        
        // Check if token is returned
        if (loginData.token) {
          addResult('Login Token Return', 'success', 'Token received from server', {
            tokenLength: loginData.token.length,
            tokenPreview: loginData.token.substring(0, 50) + '...'
          });
          
          // Store token in localStorage
          localStorage.setItem('token', loginData.token);
          addResult('Local Storage', 'success', 'Token stored in localStorage');
          
          // Verify token storage
          const storedToken = localStorage.getItem('token');
          if (storedToken === loginData.token) {
            addResult('Token Verification', 'success', 'Token correctly stored and retrieved');
          } else {
            addResult('Token Verification', 'error', 'Token mismatch in localStorage');
          }
        } else {
          addResult('Login Token Return', 'warning', 'No token in response (cookie-only auth)');
        }
        
        // Check for cookies
        const cookiesAfterLogin = document.cookie;
        const hasCookie = cookiesAfterLogin.includes('token=');
        addResult('Cookie Storage', hasCookie ? 'success' : 'warning', 
          hasCookie ? 'Token cookie set' : 'No token cookie detected', {
            cookieCount: cookiesAfterLogin.split(';').length,
            hasTokenCookie: hasCookie
          });
          
      } else {
        const errorData = await loginResponse.json();
        addResult('Login Request', 'error', `Login failed: ${errorData.error || 'Unknown error'}`, {
          status: loginResponse.status,
          error: errorData
        });
      }
    } catch (error) {
      addResult('Login Request', 'error', `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    // Test 3: Authorization Header
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const authResponse = await fetch(`${API_BASE_URL}/api/auth/me`, {
          method: 'GET',
          credentials: 'include',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (authResponse.ok) {
          const userData = await authResponse.json();
          addResult('Authorization Header', 'success', 'Bearer token authentication successful', {
            user: userData.email,
            role: userData.role
          });
        } else {
          const errorData = await authResponse.json();
          const message = errorData.error || 'Unknown error';
          addResult('Authorization Header', 'error', `Bearer token failed: ${message}`, {
            status: authResponse.status
          });
        }
      } else {
        addResult('Authorization Header', 'warning', 'No token available for testing');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addResult('Authorization Header', 'error', `Network error: ${message}`);
    }

    // Test 4: CORS Headers
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'OPTIONS',
        credentials: 'include',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer test-token'
        }
      });
      
      const corsHeaders = {
        'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
        'access-control-allow-credentials': response.headers.get('access-control-allow-credentials'),
        'access-control-allow-methods': response.headers.get('access-control-allow-methods'),
        'access-control-allow-headers': response.headers.get('access-control-allow-headers'),
      };
      
      addResult('CORS Headers', response.ok ? 'success' : 'warning', 
        'CORS configuration checked', corsHeaders);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addResult('CORS Headers', 'error', `CORS test failed: ${message}`);
    }

    // Test 5: Cookie Persistence
    try {
      const initialCookies = document.cookie;
      addResult('Cookie Persistence', 'success', 'Cookie access working', {
        cookieCount: initialCookies.split(';').length,
        hasLocalStorage: typeof Storage !== 'undefined'
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addResult('Cookie Persistence', 'error', `Cookie access failed: ${message}`);
    }

    // Update auth status
    const updatedToken = localStorage.getItem('token');
    const updatedCookies = document.cookie;
    setAuthStatus({
      hasToken: !!updatedToken,
      tokenPreview: updatedToken ? updatedToken.substring(0, 50) + '...' : null,
      cookies: updatedCookies,
      cookieCount: updatedCookies.split(';').length,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-50 border-green-500 text-green-800';
      case 'error': return 'bg-red-50 border-red-500 text-red-800';
      case 'warning': return 'bg-yellow-50 border-yellow-500 text-yellow-800';
      default: return 'bg-gray-50 border-gray-500 text-gray-800';
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🌐 Cross-Browser Authentication Test</h1>
      
      {/* Browser Information */}
      <div className="bg-blue-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Browser Information</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><strong>User Agent:</strong> {browserInfo.userAgent}</div>
          <div><strong>Language:</strong> {browserInfo.language}</div>
          <div><strong>Cookies Enabled:</strong> {browserInfo.cookieEnabled ? '✅ Yes' : '❌ No'}</div>
          <div><strong>Online:</strong> {browserInfo.onLine ? '✅ Yes' : '❌ No'}</div>
          <div><strong>Platform:</strong> {browserInfo.platform}</div>
          <div><strong>Local Storage:</strong> {browserInfo.localStorage ? '✅ Available' : '❌ Not Available'}</div>
        </div>
      </div>

      {/* Current Authentication Status */}
      <div className="bg-purple-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Current Authentication Status</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><strong>Has Token:</strong> {authStatus.hasToken ? '✅ Yes' : '❌ No'}</div>
          <div><strong>Token Preview:</strong> {authStatus.tokenPreview || 'None'}</div>
          <div><strong>Cookie Count:</strong> {authStatus.cookieCount}</div>
          <div><strong>Cookies:</strong> {authStatus.cookies || 'None'}</div>
        </div>
      </div>

      {/* Test Controls */}
      <div className="bg-gray-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Test Controls</h2>
        <div className="flex gap-4">
          <button 
            onClick={runCrossBrowserTests}
            className="bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600"
          >
            Run Cross-Browser Tests
          </button>
          <button 
            onClick={clearAllAuthData}
            className="bg-red-500 text-white px-6 py-3 rounded hover:bg-red-600"
          >
            Clear All Auth Data
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Tests will verify localStorage, cookies, CORS, and authentication flow
        </p>
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Test Results</h2>
          {testResults.map((result, index) => (
            <div 
              key={index}
              className={`p-4 rounded border-l-4 ${getStatusColor(result.status)}`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold">{result.test}</h3>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  result.status === 'success' ? 'bg-green-200 text-green-800' :
                  result.status === 'error' ? 'bg-red-200 text-red-800' :
                  'bg-yellow-200 text-yellow-800'
                }`}>
                  {result.status.toUpperCase()}
                </span>
              </div>
              <p className="text-sm mb-2">{result.message}</p>
              {result.details && (
                <details className="text-xs">
                  <summary className="cursor-pointer font-mono">Details</summary>
                  <pre className="mt-2 p-2 bg-gray-100 rounded overflow-x-auto">
                    {JSON.stringify(result.details, null, 2)}
                  </pre>
                </details>
              )}
              <p className="text-xs text-gray-500 mt-2">{result.timestamp}</p>
            </div>
          ))}
        </div>
      )}

      {/* Instructions */}
      <div className="bg-yellow-50 border-2 border-yellow-500 p-6 rounded-lg mt-6">
        <h2 className="text-xl font-semibold mb-4 text-yellow-800">📋 Testing Instructions</h2>
        <div className="space-y-2 text-yellow-700">
          <p><strong>For comprehensive testing:</strong></p>
          <ol className="list-decimal list-inside ml-4 space-y-1">
            <li>Run tests in Chrome (should work perfectly)</li>
            <li>Run tests in Edge (should work perfectly)</li>
            <li>Run tests in Firefox (check for any issues)</li>
            <li>Run tests in Safari (if available on Mac)</li>
            <li>Check browser console for any CORS errors</li>
            <li>Verify localStorage persistence across page refreshes</li>
            <li>Verify cookie behavior with credentials: include</li>
          </ol>
          <p className="mt-2"><strong>Expected Results:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>All tests should pass with ✅ status</li>
            <li>Token should be stored in localStorage</li>
            <li>Authorization header should be included in requests</li>
            <li>No CORS errors should appear in console</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
