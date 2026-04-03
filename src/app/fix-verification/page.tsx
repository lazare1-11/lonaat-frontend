"use client";

import { API_BASE_URL } from "@/config/api";
import { useState, useEffect } from "react";

export default function FixVerificationPage() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [envDetails, setEnvDetails] = useState<any>({});

  useEffect(() => {
    // Capture environment details
    const details = {
      API_BASE_URL: API_BASE_URL,
      RawEnvVar: process.env.NEXT_PUBLIC_API_URL,
      Timestamp: new Date().toISOString(),
      UserAgent: navigator.userAgent,
      Location: window.location.href
    };
    setEnvDetails(details);
    console.log('🔍 FIX VERIFICATION - Environment Details:', details);
  }, []);

  const addResult = (test: string, status: 'success' | 'error', message: string, url?: string) => {
    setTestResults(prev => [...prev, { 
      test, 
      status, 
      message, 
      url, 
      timestamp: new Date().toISOString() 
    }]);
  };

  const runComprehensiveTest = async () => {
    setLoading(true);
    setTestResults([]);
    
    console.log('🧪 STARTING COMPREHENSIVE API TEST');
    console.log('🔧 Using API_BASE_URL:', API_BASE_URL);

    // Test 1: API Root
    try {
      console.log('🧪 Testing GET /api...');
      const response = await fetch(`${API_BASE_URL}`);
      const data = await response.json();
      console.log('✅ GET /api response:', data);
      addResult('GET /api', 'success', `Status: ${response.status}, API: ${data.name}`, API_BASE_URL);
    } catch (error) {
      console.error('❌ GET /api failed:', error);
      const message = error instanceof Error ? error.message : String(error);
      addResult('GET /api', 'error', `Error: ${message}`, API_BASE_URL);
    }

    // Test 2: Health Check
    try {
      console.log('🧪 Testing GET /api/health...');
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      console.log('✅ GET /api/health response:', data);
      addResult('GET /api/health', 'success', `Status: ${response.status}, Health: ${data.status}`, `${API_BASE_URL}/health`);
    } catch (error) {
      console.error('❌ GET /api/health failed:', error);
      const message = error instanceof Error ? error.message : String(error);
      addResult('GET /api/health', 'error', `Error: ${message}`, `${API_BASE_URL}/health`);
    }

    // Test 3: Login
    try {
      console.log('🧪 Testing POST /api/auth/login...');
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'lonaat64@gmail.com', password: 'Far@el11' })
      });
      const data = await response.json();
      console.log('✅ POST /api/auth/login response:', data);
      addResult('POST /api/auth/login', response.ok ? 'success' : 'error', 
        `Status: ${response.status}, Success: ${data.success}, Token: ${!!data.token}`, 
        `${API_BASE_URL}/api/auth/login`);
    } catch (error) {
      console.error('❌ POST /api/auth/login failed:', error);
      const message = error instanceof Error ? error.message : String(error);
      addResult('POST /api/auth/login', 'error', `Error: ${message}`, `${API_BASE_URL}/api/auth/login`);
    }

    // Test 4: Auth Me (should fail without token)
    try {
      console.log('🧪 Testing GET /api/auth/me (no token)...');
      const response = await fetch(`${API_BASE_URL}/api/auth/me`);
      const data = await response.json();
      console.log('✅ GET /api/auth/me response:', data);
      addResult('GET /api/auth/me (no token)', response.ok ? 'success' : 'error', 
        `Status: ${response.status}, Error: ${data.error || 'Success'}`, 
        `${API_BASE_URL}/api/auth/me`);
    } catch (error) {
      console.error('❌ GET /api/auth/me failed:', error);
      const message = error instanceof Error ? error.message : String(error);
      addResult('GET /api/auth/me (no token)', 'error', `Error: ${message}`, `${API_BASE_URL}/api/auth/me`);
    }

    setLoading(false);
  };

  const isUsingCorrectAPI = API_BASE_URL === 'http://localhost:4000/api';
  const hasOldUrls = !isUsingCorrectAPI;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">🔧 API FIX VERIFICATION</h1>
      
      {/* Environment Status */}
      <div className={`p-6 rounded-lg mb-6 border-2 ${
        isUsingCorrectAPI ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'
      }`}>
        <h2 className="text-xl font-semibold mb-4">Environment Status</h2>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="font-medium">API_BASE_URL:</span>
            <span className={`font-mono px-2 py-1 rounded ${
              isUsingCorrectAPI ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
            }`}>
              {API_BASE_URL}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Raw Environment Variable:</span>
            <span className="font-mono text-sm">{envDetails.RawEnvVar || 'NOT SET'}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Timestamp:</span>
            <span className="text-sm">{envDetails.Timestamp}</span>
          </div>
        </div>
        
        {hasOldUrls && (
          <div className="mt-4 p-3 bg-red-100 rounded">
            <p className="text-red-800 font-semibold">❌ PROBLEM DETECTED:</p>
            <p className="text-red-700">Still using old API URLs. Browser cache needs to be cleared.</p>
          </div>
        )}
        
        {isUsingCorrectAPI && (
          <div className="mt-4 p-3 bg-green-100 rounded">
            <p className="text-green-800 font-semibold">✅ CORRECT CONFIGURATION:</p>
            <p className="text-green-700">API_BASE_URL is correctly set to localhost:4000/api</p>
          </div>
        )}
      </div>

      {/* Browser Cache Clearing Instructions */}
      {hasOldUrls && (
        <div className="bg-yellow-50 border-2 border-yellow-500 p-6 rounded-lg mb-6">
          <h2 className="text-xl font-semibold mb-4 text-yellow-800">🔄 BROWSER CACHE CLEARING INSTRUCTIONS</h2>
          <div className="space-y-3 text-yellow-700">
            <p><strong>Option 1: Hard Refresh (Recommended)</strong></p>
            <ul className="list-disc list-inside ml-4">
              <li>Windows/Linux: <kbd>Ctrl + F5</kbd> or <kbd>Ctrl + Shift + R</kbd></li>
              <li>Mac: <kbd>Cmd + Shift + R</kbd></li>
            </ul>
            
            <p><strong>Option 2: Clear Browser Cache</strong></p>
            <ol className="list-decimal list-inside ml-4">
              <li>Open Developer Tools: <kbd>F12</kbd></li>
              <li>Go to "Application" tab</li>
              <li>Click "Clear Storage" → "Clear site data"</li>
              <li>Refresh the page</li>
            </ol>
            
            <p><strong>Option 3: Incognito/Private Mode</strong></p>
            <ul className="list-disc list-inside ml-4">
              <li>Open new incognito window</li>
              <li>Navigate to this page</li>
              <li>Should show correct API URL</li>
            </ul>
          </div>
        </div>
      )}

      {/* Test Controls */}
      <div className="bg-blue-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">API Connectivity Test</h2>
        <button 
          onClick={runComprehensiveTest}
          disabled={loading || hasOldUrls}
          className={`px-6 py-3 rounded font-semibold ${
            loading || hasOldUrls 
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed' 
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {loading ? 'Running Tests...' : hasOldUrls ? 'Clear Browser Cache First' : 'Run Comprehensive Test'}
        </button>
        
        <p className="text-sm text-gray-600 mt-2">
          Check browser console (F12) for detailed test logs
        </p>
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Test Results</h2>
          {testResults.map((result, index) => (
            <div 
              key={index}
              className={`p-4 rounded border-l-4 ${
                result.status === 'success' 
                  ? 'bg-green-50 border-green-500' 
                  : 'bg-red-50 border-red-500'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold">{result.test}</h3>
                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                  result.status === 'success' 
                    ? 'bg-green-200 text-green-800' 
                    : 'bg-red-200 text-red-800'
                }`}>
                  {result.status.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-1">{result.message}</p>
              <p className="text-xs font-mono text-gray-500">{result.url}</p>
              <p className="text-xs text-gray-400">{result.timestamp}</p>
            </div>
          ))}
        </div>
      )}

      {/* Final Status */}
      {testResults.length > 0 && (
        <div className={`mt-6 p-4 rounded-lg border-2 ${
          testResults.every(r => r.status === 'success') 
            ? 'bg-green-50 border-green-500' 
            : 'bg-red-50 border-red-500'
        }`}>
          <h3 className="text-lg font-semibold mb-2">
            {testResults.every(r => r.status === 'success') ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}
          </h3>
          <p className="text-sm">
            {testResults.every(r => r.status === 'success') 
              ? 'API system is working correctly. All connection issues have been resolved.'
              : 'There are still connection issues. Check the test results above for details.'}
          </p>
        </div>
      )}
    </div>
  );
}
