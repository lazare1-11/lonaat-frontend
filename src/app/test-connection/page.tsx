"use client";

import { API_BASE_URL } from "@/config/api";
import { useState } from "react";

export default function TestConnectionPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (test: string, status: 'success' | 'error', message: string, url?: string) => {
    setResults(prev => [...prev, { test, status, message, url, timestamp: new Date().toISOString() }]);
  };

  const runTests = async () => {
    setLoading(true);
    setResults([]);
    
    // Test 1: Health endpoint
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      addResult('Health Check', 'success', `Status: ${response.status}, Data: ${JSON.stringify(data)}`, `${API_BASE_URL}/health`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addResult('Health Check', 'error', `Error: ${message}`, `${API_BASE_URL}/health`);
    }

    // Test 2: Auth login
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'lonaat64@gmail.com', password: 'Far@el11' })
      });
      const data = await response.json();
      addResult('Login', response.ok ? 'success' : 'error', `Status: ${response.status}, Has Token: ${!!data.token}`, `${API_BASE_URL}/api/auth/login`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addResult('Login', 'error', `Error: ${message}`, `${API_BASE_URL}/api/auth/login`);
    }

    // Test 3: Auth me (should fail without token)
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`);
      const data = await response.json();
      addResult('Auth/Me (No Token)', response.ok ? 'success' : 'error', `Status: ${response.status}, Message: ${data.error || 'Success'}`, `${API_BASE_URL}/api/auth/me`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      addResult('Auth/Me (No Token)', 'error', `Error: ${message}`, `${API_BASE_URL}/api/auth/me`);
    }

    setLoading(false);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">API Connection Test</h1>
      
      <div className="mb-6">
        <div className="bg-blue-100 p-4 rounded mb-4">
          <h2 className="font-semibold mb-2">Current Configuration:</h2>
          <p className="font-mono text-lg">{API_BASE_URL}</p>
        </div>
        
        <button 
          onClick={runTests}
          disabled={loading}
          className="bg-blue-500 text-white px-6 py-3 rounded disabled:bg-gray-400"
        >
          {loading ? 'Running Tests...' : 'Run Connection Tests'}
        </button>
      </div>

      <div className="space-y-4">
        {results.map((result, index) => (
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
              <span className={`px-2 py-1 rounded text-xs ${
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

      {results.length === 0 && (
        <div className="text-center text-gray-500 py-8">
          Click "Run Connection Tests" to test API endpoints
        </div>
      )}
    </div>
  );
}
