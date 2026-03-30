import { API_BASE_URL } from '@/config/api';

export interface CreateCheckoutSessionRequest {
  plan: 'free' | 'pro';
}

export interface CreateCheckoutSessionResponse {
  success: boolean;
  sessionId?: string;
  url?: string;
  plan?: string;
  error?: string;
}

export interface RevenueMetrics {
  monthlyRevenue: number;
  activeSubscribers: number;
  conversionRate: number;
  totalRevenue: number;
  churnRate: number;
  averageRevenuePerUser: number;
  projectedMonthlyRevenue: number;
}

export interface SubscriberGrowth {
  date: string;
  subscribers: number;
  revenue: number;
}

export interface RecentActivity {
  id: number;
  userName: string;
  plan: string;
  price: number;
  startedAt: string;
  status: string;
}

class PaymentsService {
  /**
   * Create a Stripe checkout session for plan upgrade
   */
  static async createCheckoutSession(plan: CreateCheckoutSessionRequest['plan']): Promise<CreateCheckoutSessionResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/payments/create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ plan }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create checkout session');
      }

      return data;
    } catch (error) {
      console.error('Create checkout session error:', error);
      throw error;
    }
  }

  /**
   * Get revenue metrics (admin only)
   */
  static async getRevenueMetrics(): Promise<RevenueMetrics> {
    try {
      const response = await fetch(`${API_BASE_URL}/revenue/metrics`, {
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch revenue metrics');
      }

      return data.data;
    } catch (error) {
      console.error('Get revenue metrics error:', error);
      throw error;
    }
  }

  /**
   * Get subscriber growth data (admin only)
   */
  static async getSubscriberGrowth(): Promise<SubscriberGrowth[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/revenue/growth`, {
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch growth data');
      }

      return data.data;
    } catch (error) {
      console.error('Get subscriber growth error:', error);
      throw error;
    }
  }

  /**
   * Get recent subscription activity (admin only)
   */
  static async getRecentActivity(limit: number = 10): Promise<RecentActivity[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/revenue/activity?limit=${limit}`, {
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch recent activity');
      }

      return data.data;
    } catch (error) {
      console.error('Get recent activity error:', error);
      throw error;
    }
  }

  /**
   * Check if user can access a specific feature
   * Admin users have unlimited access to all features
   */
  static canAccessFeature(userPlan: string, feature: string, userRole?: string): boolean {
    // Admin bypass: unlimited access to all features
    if (userRole === 'admin') {
      return true;
    }

    const featureAccess: Record<string, { free: boolean; pro: boolean }> = {
      'ai_automation': { free: false, pro: true },
      'unlimited_products': { free: false, pro: true },
      'advanced_analytics': { free: false, pro: true },
      'api_access': { free: false, pro: true },
      'custom_templates': { free: false, pro: true },
      'priority_support': { free: false, pro: true },
      'basic_ai': { free: true, pro: true },
      'limited_products': { free: true, pro: true },
      'basic_analytics': { free: true, pro: true }
    };

    const access = featureAccess[feature];
    if (!access) return false;

    if (userPlan === 'pro') return access.pro;
    return access.free;
  }

  /**
   * Get plan limits for a user
   */
  static getPlanLimits(userPlan: string) {
    const limits = {
      free: {
        maxProducts: 10,
        maxAITokens: 100,
        features: ['basic_ai', 'limited_products', 'basic_analytics']
      },
      pro: {
        maxProducts: Infinity,
        maxAITokens: Infinity,
        features: ['ai_automation', 'unlimited_products', 'advanced_analytics', 'api_access', 'custom_templates']
      }
    };

    return limits[userPlan as keyof typeof limits] || limits.free;
  }

  /**
   * Redirect to Stripe checkout
   */
  static async redirectToCheckout(plan: 'free' | 'pro'): Promise<void> {
    try {
      const session = await this.createCheckoutSession(plan);
      
      if (session.success && session.url) {
        window.location.href = session.url;
      } else {
        throw new Error('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Redirect to checkout error:', error);
      throw error;
    }
  }
}

export default PaymentsService;
