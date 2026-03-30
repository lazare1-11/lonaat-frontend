"use client";

import { useState, useEffect } from 'react';
import { TrendingUp, MousePointerClick, Network, Award, Calendar, BarChart3 } from 'lucide-react';
import { api } from '@/utils/api';

interface AnalyticsSummary {
  totalClicks: number;
  clicksToday: number;
  clicksThisWeek: number;
  uniqueProducts: number;
  uniqueNetworks: number;
  recentClicks: any[];
}

interface TopProduct {
  productId: string;
  network: string;
  clicks: number;
  lastClicked: string;
}

interface NetworkStat {
  network: string;
  clicks: number;
  percentage: string;
}

interface TrendData {
  date: string;
  clicks: number;
}

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalClicks: 0,
    clicksToday: 0,
    clicksThisWeek: 0,
    uniqueProducts: 0,
    uniqueNetworks: 0,
    recentClicks: [],
  });
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [networks, setNetworks] = useState<NetworkStat[]>([]);
  const [trends, setTrends] = useState<TrendData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch all analytics data in parallel
      const [summaryData, productsData, networksData, trendsData, clicksData] = await Promise.all([
        api.get<AnalyticsSummary>('/api/analytics/summary'),
        api.get<{ topProducts: TopProduct[] }>('/api/analytics/top-products?limit=10'),
        api.get<{ networks: NetworkStat[]; totalClicks: number; bestNetwork: NetworkStat | null }>('/api/analytics/networks'),
        api.get<{ trends: TrendData[]; networkTrends: any; totalClicks: number }>('/api/analytics/trends?days=7'),
        api.get<{ success: boolean; count: number; clicks: any[] }>('/api/affiliate/clicks').catch(() => ({ success: false, count: 0, clicks: [] }))
      ]);

      // Update summary with real click count from affiliate clicks endpoint
      const realClickCount = clicksData.success ? clicksData.count : summaryData.totalClicks;
      setSummary({
        ...summaryData,
        totalClicks: realClickCount
      });
      setTopProducts(productsData.topProducts || []);
      setNetworks(networksData.networks || []);
      setTrends(trendsData.trends || []);
    } catch (err) {
      console.error('❌ ANALYTICS - Load error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load analytics');
      
      // Set empty data on error to prevent UI crashes
      setSummary({
        totalClicks: 0,
        clicksToday: 0,
        clicksThisWeek: 0,
        uniqueProducts: 0,
        uniqueNetworks: 0,
        recentClicks: [],
      });
      setTopProducts([]);
      setNetworks([]);
      setTrends([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
          <h3 className="text-red-800 dark:text-red-400 font-semibold mb-2">Error Loading Analytics</h3>
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={loadAnalytics}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Track your affiliate performance</p>
        </div>
        <button
          onClick={loadAnalytics}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <MousePointerClick className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            {summary?.totalClicks?.toLocaleString() || "0"}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total Clicks</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            {summary?.clicksToday?.toLocaleString() || "0"}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Clicks Today</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Award className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            {summary?.uniqueProducts || 0}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Products Clicked</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <Network className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
            {summary?.uniqueNetworks || 0}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Active Networks</p>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5" />
            Top 10 Products
          </h2>
        </div>
        <div className="p-6">
          {topProducts.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No data available yet</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map((product, index) => (
                <div
                  key={`${product.productId}-${product.network}`}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{product.productId}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{product.network}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-white">{product.clicks} clicks</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(product.lastClicked).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Network Performance */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Network className="w-5 h-5" />
            Network Performance
          </h2>
        </div>
        <div className="p-6">
          {networks.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No data available yet</p>
          ) : (
            <div className="space-y-4">
              {networks.map((network, index) => (
                <div key={network.network} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {index === 0 && (
                        <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 text-xs font-semibold rounded">
                          BEST
                        </span>
                      )}
                      <span className="font-semibold text-gray-900 dark:text-white">{network.network}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-gray-900 dark:text-white">{network.clicks} clicks</span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">({network.percentage}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${network.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Click Trends */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Click Trends (Last 7 Days)
          </h2>
        </div>
        <div className="p-6">
          {trends.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No data available yet</p>
          ) : (
            <div className="space-y-3">
              {trends.map((trend) => (
                <div key={trend.date} className="flex items-center gap-4">
                  <div className="w-24 text-sm text-gray-600 dark:text-gray-400">
                    {new Date(trend.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-8 relative overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full transition-all flex items-center justify-end pr-3"
                          style={{ width: `${Math.min((trend.clicks / Math.max(...trends.map(t => t.clicks))) * 100, 100)}%` }}
                        >
                          <span className="text-white text-sm font-semibold">{trend.clicks}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
