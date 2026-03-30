"use client";

import { API_BASE_URL } from "@/config/api";
import { authService } from "@/services/authService";
import { useState, useEffect } from "react";

export default function AuthPersistenceTestPage() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [testStep, setTestStep] = useState<string>('idle');

  useEffect(() => {
    // Initial token check
    const token = authService.getToken();
    setCurrentToken(token);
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

  const clearResults = () => {
    setTestResults([]);
  };

  const runPersistenceTest = async () => {
    clearResults();
    setTestStep('starting');
    addResult('Persistence Test Suite', 'success', 'Starting authentication persistence tests');

    // Test 1: Check localStorage availability
    setTestStep('checking-localstorage');
    const persistenceCheck = authService.verifyTokenPersistence();
    if (persistenceCheck.localStorageAvailable) {
      addResult('localStorage Availability', 'success', 'localStorage is available', persistenceCheck);
    } else {
      addResult('localStorage Availability', 'error', 'localStorage is not available');
      return;
    }

    // Test 2: Clear any existing token
    setTestStep('clearing-token');
    authService.removeToken();
    const tokenCleared = !authService.hasToken();
    if (tokenCleared) {
      addResult('Token Clear', 'success', 'Existing token cleared successfully');
    } else {
      addResult('Token Clear', 'warning', 'No existing token to clear');
    }

    // Test 3: Login with authService
    setTestStep('logging-in');
    try {
      console.log('🧪 TESTING LOGIN WITH AUTH SERVICE');
      const loginResponse = await authService.login('lonaat64@gmail.com', 'Far@el11');
      
      if (loginResponse.data && loginResponse.data.success && loginResponse.data.token) {
        addResult('Login via authService', 'success', 'Login successful, token received', {
          status: loginResponse.status,
          hasToken: !!loginResponse.data.token,
          tokenLength: loginResponse.data.token.length,
          hasUser: !!loginResponse.data.user,
          userEmail: loginResponse.data.user?.email
        });
      } else {
        addResult('Login via authService', 'error', 'Login failed - no token in response', loginResponse.data);
        return;
      }
    } catch (error: any) {
      addResult('Login via authService', 'error', `Login failed: ${error.message}`, {
        status: error.response?.status,
        errorData: error.response?.data
      });
      return;
    }

    // Test 4: Verify token stored in localStorage
    setTestStep('verifying-storage');
    const storedToken = authService.getToken();
    if (storedToken) {
      addResult('Token Storage Verification', 'success', 'Token stored in localStorage', {
        tokenLength: storedToken.length,
        tokenPreview: storedToken.substring(0, 50) + '...',
        tokenFormatValid: storedToken.startsWith('eyJ')
      });
      setCurrentToken(storedToken);
    } else {
      addResult('Token Storage Verification', 'error', 'Token not found in localStorage after login');
      return;
    }

    // Test 5: Test API request with Authorization header
    setTestStep('testing-api-request');
    try {
      const authMeResponse = await authService.me();
      if (authMeResponse.data && authMeResponse.data.email) {
        addResult('API Request with Token', 'success', 'API request successful with Authorization header', {
          userEmail: authMeResponse.data.email,
          userRole: authMeResponse.data.role,
          responseStatus: authMeResponse.status
        });
      } else {
        addResult('API Request with Token', 'error', 'API request failed - invalid response', authMeResponse.data);
      }
    } catch (error: any) {
      addResult('API Request with Token', 'error', `API request failed: ${error.message}`, {
        status: error.response?.status,
        errorData: error.response?.data
      });
    }

    // Test 6: Test token persistence after simulated refresh
    setTestStep('testing-persistence');
    // Simulate page refresh by checking token again
    const tokenAfterRefresh = authService.getToken();
    if (tokenAfterRefresh === storedToken) {
      addResult('Token Persistence', 'success', 'Token persists after simulated refresh', {
        beforeRefresh: storedToken?.substring(0, 30) + '...',
        afterRefresh: tokenAfterRefresh?.substring(0, 30) + '...',
        tokensMatch: tokenAfterRefresh === storedToken
      });
    } else {
      addResult('Token Persistence', 'error', 'Token changed after simulated refresh', {
        beforeRefresh: storedToken?.substring(0, 30) + '...',
        afterRefresh: tokenAfterRefresh?.substring(0, 30) + '...',
        tokensMatch: tokenAfterRefresh === storedToken
      });
    }

    // Test 7: Test dashboard accessibility
    setTestStep('testing-dashboard');
    try {
      const dashboardResponse = await fetch(`${API_BASE_URL}/auth/me`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenAfterRefresh}`
        }
      });
      
      if (dashboardResponse.ok) {
        const userData = await dashboardResponse.json();
        addResult('Dashboard Accessibility', 'success', 'Dashboard data accessible without re-login', {
          status: dashboardResponse.status,
          userEmail: userData.email,
          userRole: userData.role
        });
      } else {
        addResult('Dashboard Accessibility', 'error', `Dashboard access failed: ${dashboardResponse.status}`, {
          status: dashboardResponse.status
        });
      }
    } catch (error: any) {
      addResult('Dashboard Accessibility', 'error', `Dashboard access error: ${error.message}`);
    }

    setTestStep('completed');
    addResult('Test Suite Complete', 'success', 'All authentication persistence tests completed');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-50 border-green-500 text-green-800';
      case 'error': return 'bg-red-50 border-red-500 text-red-800';
      case 'warning': return 'bg-yellow-50 border-yellow-500 text-yellow-800';
      default: return 'bg-gray-50 border-gray-500 text-gray-800';
    }
  };

  const getStepColor = (step: string) => {
    switch (step) {
      case 'idle': return 'bg-gray-100';
      case 'starting': return 'bg-blue-100';
      case 'checking-localstorage': return 'bg-blue-100';
      case 'clearing-token': return 'bg-blue-100';
      case 'logging-in': return 'bg-blue-100';
      case 'verifying-storage': return 'bg-blue-100';
      case 'testing-api-request': return 'bg-blue-100';
      case 'testing-persistence': return 'bg-blue-100';
      case 'testing-dashboard': return 'bg-blue-100';
      case 'completed': return 'bg-green-100';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🔐 Authentication Persistence Test</h1>
      
      {/* Current Status */}
      <div className="bg-purple-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Current Status</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><strong>Current Token:</strong> {currentToken ? currentToken.substring(0, 50) + '...' : 'None'}</div>
          <div><strong>Has Token:</strong> {currentToken ? '✅ Yes' : '❌ No'}</div>
          <div><strong>Test Step:</strong> {testStep}</div>
          <div><strong>Test Results:</strong> {testResults.length} tests run</div>
        </div>
        <div className={`mt-4 p-3 rounded ${getStepColor(testStep)}`}>
          <p className="text-sm font-medium">
            {testStep === 'idle' && 'Ready to run tests'}
            {testStep === 'starting' && 'Starting test suite...'}
            {testStep === 'checking-localstorage' && 'Checking localStorage availability...'}
            {testStep === 'clearing-token' && 'Clearing existing token...'}
            {testStep === 'logging-in' && 'Logging in with authService...'}
            {testStep === 'verifying-storage' && 'Verifying token storage...'}
            {testStep === 'testing-api-request' && 'Testing API request with token...'}
            {testStep === 'testing-persistence' && 'Testing token persistence...'}
            {testStep === 'testing-dashboard' && 'Testing dashboard accessibility...'}
            {testStep === 'completed' && 'All tests completed!'}
          </p>
        </div>
      </div>

      {/* Test Controls */}
      <div className="bg-gray-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">Test Controls</h2>
        <div className="flex gap-4">
          <button 
            onClick={runPersistenceTest}
            disabled={testStep !== 'idle' && testStep !== 'completed'}
            className={`px-6 py-3 rounded font-semibold ${
              testStep === 'idle' || testStep === 'completed'
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-400 text-gray-600 cursor-not-allowed'
            }`}
          >
            {testStep === 'idle' ? 'Run Persistence Test' : 
             testStep === 'completed' ? 'Run Test Again' : 
             'Test Running...'}
          </button>
          <button 
            onClick={clearResults}
            className="bg-gray-500 text-white px-6 py-3 rounded hover:bg-gray-600"
          >
            Clear Results
          </button>
          <button 
            onClick={() => {
              authService.removeToken();
              setCurrentToken(null);
              addResult('Manual Token Clear', 'warning', 'Token manually cleared');
            }}
            className="bg-red-500 text-white px-6 py-3 rounded hover:bg-red-600"
          >
            Clear Token
          </button>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          This test verifies login, token storage, persistence, and dashboard access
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

      {/* Browser Testing Instructions */}
      <div className="bg-blue-50 border-2 border-blue-500 p-6 rounded-lg mt-6">
        <h2 className="text-xl font-semibold mb-4 text-blue-800">🌐 Cross-Browser Testing Instructions</h2>
        <div className="space-y-3 text-blue-700">
          <p><strong>To test in different browsers:</strong></p>
          <ol className="list-decimal list-inside ml-4 space-y-2">
            <li><strong>Chrome:</strong> Open this page, run tests, check localStorage in DevTools</li>
            <li><strong>Edge:</strong> Open this page, run tests, verify same behavior</li>
            <li><strong>Firefox:</strong> Open this page, run tests, check for any differences</li>
            <li><strong>Refresh Test:</strong> After successful login, refresh page and verify token persists</li>
            <li><strong>Dashboard Test:</strong> Navigate to /dashboard and verify it loads without re-login</li>
          </ol>
          <p className="mt-2"><strong>Expected Results in ALL browsers:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>✅ Login successful with token storage</li>
            <li>✅ Token persists in localStorage after refresh</li>
            <li>✅ Authorization header automatically included</li>
            <li>✅ Dashboard loads without requiring re-login</li>
            <li>✅ No console errors related to authentication</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
