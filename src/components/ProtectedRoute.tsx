'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔒 PROTECTED ROUTE CHECK');
    console.log('👤 User:', !!user);
    console.log('⏳ Loading:', loading);
    
    // Check for token in localStorage
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    console.log('🔑 Token exists:', !!token);
    
    // Wait for loading to complete before making any decisions
    if (loading) {
      console.log('⏳ Still loading - waiting...');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      return;
    }
    
    // Loading complete - now check auth state
    if (!token && !user) {
      console.log('❌ NO TOKEN AND NO USER - Redirecting to /login');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      router.push('/login');
      return;
    }
    
    if (token && user) {
      console.log('✅ USER AUTHENTICATED');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      setIsChecking(false);
      return;
    }
    
    // Token exists but no user - this shouldn't happen after loading completes
    // It means the token is invalid or auth fetch failed
    if (token && !user) {
      console.log('⚠️ TOKEN EXISTS BUT NO USER AFTER LOADING - Token may be invalid');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      // Give it a moment, then allow access anyway (AuthContext will handle it)
      setIsChecking(false);
    }
  }, [user, loading, router]);

  // Show loading state while checking authentication
  if (loading || isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text/60">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  // If no user after loading, don't render children (redirect will happen)
  if (!user) {
    return null;
  }

  // User is authenticated, render children
  return <>{children}</>;
}
