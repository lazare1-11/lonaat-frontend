import useSWR from 'swr';
import { apiFetcher } from '@/lib/fetcher';

// Generic SWR hook with optimized configuration
export function useApiSWR<T>(endpoint: string | null, options?: {
  revalidateOnFocus?: boolean;
  dedupingInterval?: number;
  refreshInterval?: number;
}) {
  const {
    revalidateOnFocus = false,
    dedupingInterval = 60000,
    refreshInterval = 0,
    ...restOptions
  } = options || {};

  return useSWR<T>(
    endpoint,
    endpoint ? apiFetcher : null,
    {
      revalidateOnFocus,
      dedupingInterval,
      refreshInterval,
      ...restOptions
    }
  );
}

// Specific hooks for common data
export function useUser() {
  return useApiSWR('/api/auth/me', {
    revalidateOnFocus: false,
    dedupingInterval: 300000, // 5 minutes
  });
}

export function useProducts() {
  return useApiSWR('/api/products', {
    revalidateOnFocus: false,
    dedupingInterval: 120000, // 2 minutes
  });
}

export function useStats() {
  console.log('📊 USE STATS - Calling /api/analytics/earnings endpoint');
  
  const result = useApiSWR('/api/analytics/earnings', {
    revalidateOnFocus: false,
    dedupingInterval: 300000, // 5 minutes
    refreshInterval: 60000, // 1 minute auto-refresh
  });
  
  // Log results
  if (result.error) {
    console.error('❌ USE STATS - Error fetching stats:', result.error);
  } else if (result.data) {
    console.log('✅ USE STATS - Stats loaded successfully:', result.data);
    console.log('EARNINGS:', result.data);
  }
  
  return result;
}

export function useAffiliateData() {
  return useApiSWR('/affiliate', {
    revalidateOnFocus: false,
    dedupingInterval: 180000, // 3 minutes
  });
}
