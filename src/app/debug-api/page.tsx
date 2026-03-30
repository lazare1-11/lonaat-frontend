"use client";

import { API_BASE_URL } from "@/config/api";
import { useEffect, useState } from "react";

export default function DebugAPIPage() {
  const [envVars, setEnvVars] = useState({});

  useEffect(() => {
    // Check all environment variables
    const vars = {
      NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
      API_BASE_URL: API_BASE_URL,
      NODE_ENV: process.env.NODE_ENV,
    };
    setEnvVars(vars);
    
    console.log('🔍 DEBUG - Environment Variables:', vars);
    console.log('🔍 DEBUG - API_BASE_URL from config:', API_BASE_URL);
  }, []);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">API Configuration Debug</h1>
      
      <div className="bg-gray-100 p-4 rounded mb-4">
        <h2 className="font-semibold mb-2">Environment Variables:</h2>
        <pre className="text-sm">
          {JSON.stringify(envVars, null, 2)}
        </pre>
      </div>

      <div className="bg-blue-100 p-4 rounded mb-4">
        <h2 className="font-semibold mb-2">Current API Base URL:</h2>
        <p className="text-lg font-mono">{API_BASE_URL}</p>
      </div>

      <div className="bg-yellow-100 p-4 rounded mb-4">
        <h2 className="font-semibold mb-2">Test API Calls:</h2>
        <button 
          onClick={() => {
            console.log('🧪 Testing health endpoint...');
            fetch(`${API_BASE_URL}/health`)
              .then(r => r.json())
              .then(data => console.log('✅ Health response:', data))
              .catch(err => console.error('❌ Health error:', err));
          }}
          className="bg-blue-500 text-white px-4 py-2 rounded mr-2"
        >
          Test Health
        </button>
        
        <button 
          onClick={() => {
            console.log('🧪 Testing auth/me endpoint...');
            fetch(`${API_BASE_URL}/auth/me`)
              .then(r => r.json())
              .then(data => console.log('✅ Auth/Me response:', data))
              .catch(err => console.error('❌ Auth/Me error:', err));
          }}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Test Auth/Me
        </button>
      </div>

      <div className="text-sm text-gray-600">
        <p>Check browser console for detailed logs.</p>
        <p>If you see old URLs, clear browser cache and hard refresh (Ctrl+F5).</p>
      </div>
    </div>
  );
}
