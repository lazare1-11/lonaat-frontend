"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { API_BASE_URL } from "@/config/api";
import { apiFetch } from "@/lib/api";
import { safeFetch } from "@/utils/safeFetch";
import { 
  DollarSign, 
  Users, 
  TrendingUp, 
  CreditCard, 
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Calendar
} from "lucide-react";

interface RevenueMetrics {
  monthlyRevenue: number;
  activeSubscribers: number;
  conversionRate: number;
  totalRevenue: number;
  churnRate: number;
  averageRevenuePerUser: number;
  projectedMonthlyRevenue: number;
}

interface SubscriberGrowth {
  date: string;
  subscribers: number;
  revenue: number;
}

interface RecentActivity {
  id: number;
  userName: string;
  plan: string;
  price: number;
  startedAt: string;
  status: string;
}

export default function RevenueDashboard() {
  const { user } = useAuth();
  const { showError } = useToast();
  const [metrics, setMetrics] = useState<RevenueMetrics | null>(null);
  const [growth, setGrowth] = useState<SubscriberGrowth[]>([]);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Only show revenue dashboard to admin users
  if (user?.role !== 'admin') {
    return (
      <div className="bg-surface rounded-2xl shadow-lg p-8 border border-primary/10">
        <div className="text-center">
          <DollarSign className="w-16 h-16 text-text/30 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text mb-2">Admin Access Required</h3>
          <p className="text-text/60">Revenue dashboard is only available to administrators</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    fetchRevenueData();
  }, []);

  const fetchRevenueData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Use safeFetch with fallback data to prevent crashes
      const response = await safeFetch(`${API_BASE_URL}/api/analytics/earnings`) || {
        totalEarnings: 0,
        totalClicks: 0,
        activeProducts: 0,
        conversionRate: 0,
        recentActivity: []
      };

      console.log('📊 REVENUE DASHBOARD - API Response:', response);
      console.log('EARNINGS:', response);
      console.log('📊 REVENUE DASHBOARD - Recent Activity:', response.recentActivity);
      console.log('📊 REVENUE DASHBOARD - Activity Type:', typeof response.recentActivity, Array.isArray(response.recentActivity));

      // Set safe fallback data
      setMetrics({
        totalRevenue: response.totalEarnings || 0,
        activeSubscribers: 0,
        conversionRate: response.conversionRate || 0,
        monthlyRevenue: response.totalEarnings || 0,
        churnRate: 0,
        averageRevenuePerUser: 0,
        projectedMonthlyRevenue: 0
      });
      
      setGrowth([]);
      
      // Ensure activity is always an array with proper fallback
      const activityData = response.recentActivity || response.data?.recentActivity || [];
      const safeActivity = Array.isArray(activityData) ? activityData : [];
      console.log('📊 REVENUE DASHBOARD - Safe Activity Array:', safeActivity);
      setActivity(safeActivity);
      
    } catch (error) {
      console.error('Revenue dashboard error:', error);
      setError('Failed to load revenue data');
      showError('Failed to load revenue data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div>{error}</div>;
  if (!metrics) return <div>Loading dashboard...</div>;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-text mb-2">Revenue Dashboard</h1>
        <p className="text-text/60">Track your subscription business performance</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-primary" />
            </div>
            <div className="text-xs text-text/50">Monthly</div>
          </div>
          <div className="text-2xl font-bold text-text mb-1">
            {formatCurrency(metrics.monthlyRevenue)}
          </div>
          <div className="text-sm text-text/60">Monthly Revenue</div>
        </div>

        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-secondary" />
            </div>
            <div className="text-xs text-text/50">Active</div>
          </div>
          <div className="text-2xl font-bold text-text mb-1">
            {metrics.activeSubscribers}
          </div>
          <div className="text-sm text-text/60">Active Subscribers</div>
        </div>

        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-accent" />
            </div>
            <div className="flex items-center text-xs text-text/50">
              {metrics.conversionRate > 0 && <ArrowUpRight className="w-3 h-3 text-green-400 mr-1" />}
              {metrics.conversionRate}%
            </div>
          </div>
          <div className="text-2xl font-bold text-text mb-1">
            {metrics.conversionRate}%
          </div>
          <div className="text-sm text-text/60">Conversion Rate</div>
        </div>

        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-purple-400" />
            </div>
            <div className="text-xs text-text/50">ARPU</div>
          </div>
          <div className="text-2xl font-bold text-text mb-1">
            {formatCurrency(metrics.averageRevenuePerUser)}
          </div>
          <div className="text-sm text-text/60">Avg Revenue Per User</div>
        </div>
      </div>

      {/* Growth Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Chart */}
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <h2 className="text-xl font-bold text-text mb-6">Subscriber Growth</h2>
          <div className="space-y-4">
            {growth.map((item) => (
              <div key={item.date} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-text/50" />
                  <span className="text-text/80">{item.date}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm font-medium text-text">{item.subscribers} users</div>
                    <div className="text-xs text-text/50">{formatCurrency(item.revenue)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <h2 className="text-xl font-bold text-text mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {(Array.isArray(activity) ? activity : []).slice(0, 8).map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-text">{item.userName}</div>
                  <div className="text-xs text-text/50">
                    {item.plan} • {formatDate(item.startedAt)}
                  </div>
                </div>
                <div className="text-sm font-medium text-primary">
                  {formatCurrency(item.price)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <h3 className="text-lg font-semibold text-text mb-4">Total Revenue</h3>
          <div className="text-3xl font-bold text-primary mb-2">
            {formatCurrency(metrics.totalRevenue)}
          </div>
          <div className="text-sm text-text/60">All time revenue</div>
        </div>

        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <h3 className="text-lg font-semibold text-text mb-4">Projected Monthly</h3>
          <div className="text-3xl font-bold text-secondary mb-2">
            {formatCurrency(metrics.projectedMonthlyRevenue)}
          </div>
          <div className="text-sm text-text/60">Based on current subscribers</div>
        </div>

        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <h3 className="text-lg font-semibold text-text mb-4">Churn Rate</h3>
          <div className="text-3xl font-bold text-accent mb-2">
            {metrics.churnRate}%
          </div>
          <div className="text-sm text-text/60">Monthly churn rate</div>
        </div>
      </div>
    </div>
  );
}
