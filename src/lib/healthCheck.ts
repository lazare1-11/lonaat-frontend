import { API_BASE_URL } from '@/config/api';

const BASE_URL = `${API_BASE_URL}/api`;

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('❌ Backend health check failed:', response.status);
      return false;
    }

    const data = await response.json();
    
    if (data.status === 'healthy') {
      console.log('✅ Backend health check passed:', data);
      return true;
    }

    console.error('❌ Backend unhealthy:', data);
    return false;
  } catch (error) {
    console.error('❌ Backend health check error:', error);
    return false;
  }
}

export async function waitForBackend(maxAttempts = 5, delayMs = 1000): Promise<boolean> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    console.log(`🔍 Backend health check attempt ${attempt}/${maxAttempts}...`);
    
    const isHealthy = await checkBackendHealth();
    
    if (isHealthy) {
      console.log('✅ Backend is ready');
      return true;
    }

    if (attempt < maxAttempts) {
      console.log(`⏳ Waiting ${delayMs}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  console.error('❌ Backend health check failed after all attempts');
  return false;
}
