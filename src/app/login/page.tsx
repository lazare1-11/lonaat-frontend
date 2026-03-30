"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { API_BASE_URL } from "@/config/api";

export default function LoginPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (user) {
      console.log('🔓 User already authenticated, redirecting to dashboard...');
      router.push('/dashboard');
    }
  }, [user, router]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    
    try {
      if (!API_BASE_URL) throw new Error('NEXT_PUBLIC_API_URL not set');
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      console.log('🔐 Login response:', { success: data.success, hasToken: !!data.token });

      if (data?.token) {
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('💾 STORING TOKEN IN LOCALSTORAGE');
        console.log('🔑 Token to store:', data.token.substring(0, 50) + '...');
        
        localStorage.setItem("token", data.token);
        console.log('✅ TOKEN SAVED:', data.token.substring(0, 50) + '...');
        
        // Immediate verification
        const storedToken = localStorage.getItem("token");
        console.log('🔍 Immediate verification - Token in localStorage:', !!storedToken);
        
        if (storedToken) {
          console.log('✅ TOKEN SUCCESSFULLY STORED');
          console.log('🔑 Stored token preview:', storedToken.substring(0, 50) + '...');
          console.log('🔑 Tokens match:', storedToken === data.token);
        } else {
          console.error('❌ TOKEN STORAGE FAILED - localStorage.getItem returned null');
        }
        
        // Test token retrieval multiple times
        console.log('🧪 Testing token retrieval stability...');
        for (let i = 0; i < 3; i++) {
          const testToken = localStorage.getItem("token");
          console.log(`Test ${i + 1}: Token exists:`, !!testToken);
        }
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        setSuccess("Login successful! Redirecting...");
        
        // Use setTimeout to ensure token is fully stored before redirect
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 100);
      } else {
        console.error('❌ Login failed FULL:', {
          response: data,
          error: data?.error,
          hasSuccess: !!data?.success,
          hasToken: !!data?.token
        });
        setError(data.error || "Invalid email or password");
      }
    } catch (err: any) {
      setError("Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="max-w-md w-full mx-auto mt-20">
        <div className="bg-white shadow-xl rounded-2xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back 👋</h1>
            <p className="text-gray-600">Sign in to your account to continue</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
              <span className="text-lg">❌</span>
              <span>{error}</span>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm flex items-center gap-2">
              <span className="text-lg">✔</span>
              <span>{success}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-gray-900"
                placeholder="Enter your email"
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-gray-900"
                placeholder="Enter your password"
              />
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Register CTA */}
          <p className="text-center mt-6 text-gray-600">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
