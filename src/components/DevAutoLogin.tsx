'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { API_BASE_URL } from '@/config/api';
import { apiFetch } from '@/lib/api';

export default function DevAutoLogin() {
  const { user, loading } = useAuth();

  useEffect(() => {
    // SAFETY: Only run in development
    if (process.env.NODE_ENV === 'production') return;

    // Wait for auth loading to finish before deciding
    if (loading) return;

    // If already logged in, skip
    if (user) return;

    // Prevent infinite loop: only attempt once per browser session
    if (sessionStorage.getItem('dev_auto_login_attempted')) return;
    sessionStorage.setItem('dev_auto_login_attempted', '1');

    console.log('🔓 DEV AUTO-LOGIN: Attempting automatic admin login...');

    if (!API_BASE_URL) {
      console.error('❌ DEV AUTO-LOGIN: NEXT_PUBLIC_API_URL not set');
      return;
    }
    fetch(`${API_BASE_URL}/dev/auto-login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' }
    })
      .then(r => r.json())
      .then(data => {
        if (data.success && data.token) {
          console.log('✅ DEV AUTO-LOGIN: Success!');
          localStorage.setItem('token', data.token);
          window.location.href = '/dashboard';
        } else {
          console.log('❌ DEV AUTO-LOGIN: Failed -', data.error || 'no token');
        }
      })
      .catch(err => console.error('❌ DEV AUTO-LOGIN: Error -', err));
  }, [user, loading]);

  return null;
}
