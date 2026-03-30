import useSWR from 'swr';
import { useLanguage } from '@/contexts/LanguageContext';

import { API_BASE_URL } from '@/config/api';

// Fetcher function for SWR
async function fetcher(url: string) {
  const response = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export function useAffiliateProducts() {
  const { t } = useLanguage();

  const { data, error, isLoading, mutate } = useSWR(
    `${API_BASE_URL}/api/products`,
    fetcher,
    {
      revalidateOnFocus: false, // Don't refetch when window regains focus
      revalidateOnReconnect: true, // Refetch when reconnecting
      dedupingInterval: 60000, // Dedupe requests within 60 seconds
      errorRetryCount: 3, // Retry failed requests 3 times
      errorRetryInterval: 5000, // Wait 5 seconds between retries
    }
  );

  return {
    products: data?.products || [],
    sources: data?.sources || { api: 0, public: 0, manual: 0 },
    networks: data?.networks || [],
    pagination: data?.pagination || { page: 1, limit: 20, total: 0, pages: 0 },
    isLoading,
    isError: !!error,
    error: error ? t("affiliate.products.error") : null,
    mutate, // Function to manually re-fetch data
  };
}
