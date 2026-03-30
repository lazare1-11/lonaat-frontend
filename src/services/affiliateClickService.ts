import { API_BASE_URL } from '@/config/api';

export interface TrackClickRequest {
  product_id: string | number;
  affiliate_link: string;
  network?: string;
  sub_id?: string;
}

export interface TrackClickResponse {
  success: boolean;
  click_id: number;
  click_token: string;
  redirect_url: string;
  message: string;
}

export interface ClickStats {
  total_clicks: number;
  total_revenue: number;
  conversions: number;
  conversion_rate: string;
}

/**
 * Track affiliate click and get redirect URL
 */
export async function trackAffiliateClick(data: TrackClickRequest): Promise<TrackClickResponse> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const fullUrl = `${API_BASE_URL}/affiliate/click`;
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 TRACKING AFFILIATE CLICK');
  console.log('🌐 API URL:', fullUrl);
  console.log('📦 Product ID:', data.product_id);
  console.log('🔗 Affiliate Link:', data.affiliate_link);
  console.log('🔑 Token exists:', !!token);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(fullUrl, {
    method: 'POST',
    headers,
    credentials: 'include',
    body: JSON.stringify(data),
  });
  
  console.log('📊 Response status:', response.status);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('❌ Click tracking failed:', errorData);
    throw new Error(errorData.error || 'Failed to track click');
  }
  
  const result = await response.json();
  console.log('✅ Click tracked successfully');
  console.log('🆔 Click ID:', result.click_id);
  console.log('🎫 Click Token:', result.click_token);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  return result;
}

/**
 * Get user's click history
 */
export async function getClickHistory(): Promise<any[]> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const fullUrl = `${API_BASE_URL}/affiliate/clicks`;
  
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
    throw new Error('Failed to get click history');
  }
  
  const result = await response.json();
  return result.clicks || [];
}

/**
 * Get click statistics
 */
export async function getClickStats(): Promise<ClickStats> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const fullUrl = `${API_BASE_URL}/affiliate/clicks/stats`;
  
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
    throw new Error('Failed to get click stats');
  }
  
  const result = await response.json();
  return result.stats;
}

/**
 * Track click and redirect to affiliate link
 * This is the main function to use when user clicks a product
 */
export async function trackAndRedirect(
  productId: string | number,
  affiliateLink: string,
  network?: string
): Promise<void> {
  try {
    console.log('🚀 Track and redirect initiated');
    console.log('📦 Product ID:', productId);
    console.log('🔗 Affiliate Link:', affiliateLink);
    
    // Track the click
    const result = await trackAffiliateClick({
      product_id: productId,
      affiliate_link: affiliateLink,
      network: network || 'direct',
    });
    
    console.log('✅ Click tracked, redirecting...');
    console.log('🔄 Redirect URL:', result.redirect_url);
    
    // Redirect to affiliate link
    window.location.href = result.redirect_url;
    
  } catch (error) {
    console.error('❌ Track and redirect failed:', error);
    
    // Even if tracking fails, still redirect to affiliate link
    console.warn('⚠️ Redirecting anyway despite tracking failure');
    window.location.href = affiliateLink;
  }
}
