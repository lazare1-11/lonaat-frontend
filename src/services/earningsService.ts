import { API_BASE_URL } from '@/config/api';

export interface Earning {
  id: number;
  user_id: number;
  product_id: number | null;
  commission_amount: number;
  status: 'pending' | 'confirmed' | 'approved' | 'paid';
  network: string | null;
  external_ref: string | null;
  created_at: string;
  paid_at: string | null;
  approved_at: string | null;
  campaign_id: number | null;
  click_id: number | null;
}

export interface EarningsDashboard {
  total_earnings: number;
  total_count: number;
  pending_earnings: number;
  pending_count: number;
  confirmed_earnings: number;
  confirmed_count: number;
  paid_earnings: number;
  paid_count: number;
  current_balance: number;
  withdrawable_balance: number;
  pending_balance: number;
}

/**
 * Get user's earnings with optional filtering
 */
export async function getEarnings(
  status?: 'pending' | 'confirmed' | 'approved' | 'paid',
  limit?: number,
  offset?: number
): Promise<Earning[]> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  
  const params = new URLSearchParams();
  if (status) params.append('status', status);
  if (limit) params.append('limit', limit.toString());
  if (offset) params.append('offset', offset.toString());
  
  const fullUrl = `${API_BASE_URL}/earnings?${params.toString()}`;
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('💰 GET EARNINGS');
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
    console.error('❌ Get earnings failed:', errorData);
    throw new Error(errorData.error || 'Failed to get earnings');
  }
  
  const result = await response.json();
  console.log('✅ Earnings retrieved:', result.count);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  return result.earnings || [];
}

/**
 * Get earnings dashboard summary
 */
export async function getEarningsDashboard(): Promise<EarningsDashboard> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const fullUrl = `${API_BASE_URL}/earnings/dashboard`;
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 GET EARNINGS DASHBOARD');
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
    console.error('❌ Get dashboard failed:', errorData);
    throw new Error(errorData.error || 'Failed to get dashboard');
  }
  
  const result = await response.json();
  console.log('✅ Dashboard retrieved');
  console.log('💰 Total earnings:', result.dashboard.total_earnings);
  console.log('⏳ Pending:', result.dashboard.pending_earnings);
  console.log('✅ Confirmed:', result.dashboard.confirmed_earnings);
  console.log('💵 Paid:', result.dashboard.paid_earnings);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  return result.dashboard;
}

/**
 * Get specific earning details
 */
export async function getEarningById(id: number): Promise<Earning> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const fullUrl = `${API_BASE_URL}/earnings/${id}`;
  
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
    throw new Error(errorData.error || 'Failed to get earning');
  }
  
  const result = await response.json();
  return result.earning;
}
