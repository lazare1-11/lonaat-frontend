"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/config/api";

export default function TestAffiliatePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const testAPI = async () => {
      try {
        console.log("🔄 Testing API call...");
        console.log("📡 API URL:", `${API_BASE_URL}/api/affiliate/products?limit=3`);
        
        const response = await fetch(`${API_BASE_URL}/api/affiliate/products?limit=3`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log("📡 Response Status:", response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`API Error: ${response.status} - ${errorText}`);
        }

        const responseData = await response.json();
        console.log("📦 Response Data:", responseData);
        
        setData(responseData);
      } catch (err) {
        console.error("❌ Error:", err);
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    testAPI();
  }, []);

  return (
    <div className="min-h-screen bg-background text-text p-8">
      <h1 className="text-3xl font-bold mb-6">Affiliate API Test</h1>
      
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">API Configuration:</h2>
        <p className="text-text/60">API_BASE_URL: {API_BASE_URL}</p>
      </div>

      {loading && (
        <div className="text-center py-12">
          <p>Loading...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
          <p className="text-red-400 font-medium">Error:</p>
          <p className="text-red-300">{error}</p>
        </div>
      )}

      {data && (
        <div className="space-y-6">
          <div className="bg-surface rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4">Response Data:</h2>
            <pre className="bg-background rounded-lg p-4 overflow-auto text-sm">
              {JSON.stringify(data, null, 2)}
            </pre>
          </div>
          
          {data.products && (
            <div className="bg-surface rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4">Products ({data.products.length}):</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.products.slice(0, 3).map((product: any) => (
                  <div key={product.id} className="border border-primary/20 rounded-lg p-4">
                    <h3 className="font-semibold">{product.title}</h3>
                    <p className="text-text/60">{product.description}</p>
                    <p className="text-primary font-bold">${product.price}</p>
                    <p className="text-accent">{product.commission}% commission</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
