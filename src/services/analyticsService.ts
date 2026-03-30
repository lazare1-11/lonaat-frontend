import { API_BASE_URL } from '@/config/api';

export interface AnalyticsSummary {
  total_clicks: number;
  total_earnings: number;
  pending_earnings: number;
  conversion_rate: number;
  conversions: number;
  earnings_count: number;
  pending_count: number;
}

export interface TopProduct {
  product_id: number;
  product_name: string;
  network: string | null;
  payout: number;
  image: string | null;
  total_clicks?: number;
  total_revenue?: number;
  total_earnings?: number;
  earnings_count?: number;
}

export interface RecentActivity {
  id: number;
  product_id: number;
  created_at: string;
  converted: boolean;
  revenue: number;
  network: string | null;
}

export interface AnalyticsDashboard {
  summary: AnalyticsSummary;
  top_products_by_clicks: TopProduct[];
  top_products_by_earnings: TopProduct[];
  recent_activity: RecentActivity[];
}

/**
 * Get analytics dashboard data
 */
export async function getAnalyticsDashboard(): Promise<AnalyticsDashboard> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const fullUrl = `${API_BASE_URL}/analytics/dashboard`;
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 GET ANALYTICS DASHBOARD');
  console.log('🌐 API URL:', fullUrl);
  console.log('🔑 Token exists:', !!token);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(fullUrl, {
    method: 'GET',
    headers,
    credentials: 'include',
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('❌ Get analytics dashboard failed:', errorData);
    throw new Error(errorData.error || 'Failed to get analytics dashboard');
  }
  
  const result = await response.json();
  
  console.log('✅ Analytics dashboard retrieved');
  console.log('📊 Total Clicks:', result.dashboard.summary.total_clicks);
  console.log('💰 Total Earnings:', result.dashboard.summary.total_earnings);
  console.log('📈 Conversion Rate:', result.dashboard.summary.conversion_rate + '%');
  console.log('🏆 Top Products:', result.dashboard.top_products_by_clicks.length);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  return result.dashboard;
}
