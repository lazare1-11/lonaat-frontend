"use client";

import { useState, useEffect } from 'react';
import AdminLayout from "@/layouts/AdminLayout";
import { BarChart3, TrendingUp, Users, DollarSign, Package, Activity } from 'lucide-react';
import { apiFetch } from "@/lib/api";

interface Analytics {
  total_users: number;
  active_users: number;
  total_products: number;
  active_campaigns: number;
  total_volume: number;
  pending_withdrawals: number;
  total_commissions: number;
}

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiFetch('/admin/dashboard');
      if (response.stats) {
        setAnalytics(response.stats);
      }
    } catch (err: any) {
      console.error('Error fetching analytics:', err);
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Analytics Overview</h1>
          <p className="text-gray-600 mt-1">Platform performance and statistics</p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {analytics ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Total Users */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Users</h3>
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-gray-900">{analytics.total_users.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-2">Registered users</p>
            </div>

            {/* Active Users */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Active Users</h3>
                <Activity className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-green-600">{analytics.active_users.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-2">Currently active</p>
            </div>

            {/* Total Products */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Products</h3>
                <Package className="w-8 h-8 text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-purple-600">{analytics.total_products.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-2">Active products</p>
            </div>

            {/* Active Campaigns */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Active Campaigns</h3>
                <TrendingUp className="w-8 h-8 text-orange-600" />
              </div>
              <p className="text-3xl font-bold text-orange-600">{analytics.active_campaigns.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-2">Running campaigns</p>
            </div>

            {/* Total Volume */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Volume</h3>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
              <p className="text-3xl font-bold text-green-600">${analytics.total_volume.toFixed(2)}</p>
              <p className="text-sm text-gray-500 mt-2">Transaction volume</p>
            </div>

            {/* Total Commissions */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Commissions</h3>
                <BarChart3 className="w-8 h-8 text-indigo-600" />
              </div>
              <p className="text-3xl font-bold text-indigo-600">${analytics.total_commissions.toFixed(2)}</p>
              <p className="text-sm text-gray-500 mt-2">Earned commissions</p>
            </div>

            {/* Pending Withdrawals */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Pending Withdrawals</h3>
                <DollarSign className="w-8 h-8 text-yellow-600" />
              </div>
              <p className="text-3xl font-bold text-yellow-600">{analytics.pending_withdrawals}</p>
              <p className="text-sm text-gray-500 mt-2">Awaiting approval</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No analytics data</h3>
            <p className="mt-1 text-sm text-gray-500">Analytics data will appear here</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
