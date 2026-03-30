"use client";

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, TrendingUp, Package } from 'lucide-react';

interface AffiliateNetwork {
  id: string;
  name: string;
  logo: string;
  status: 'connected' | 'disconnected' | 'pending';
  productsCount: number;
  totalEarnings: number;
  apiKeyConfigured: boolean;
}

export default function AffiliateMarketplace() {
  const [networks, setNetworks] = useState<AffiliateNetwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'connected' | 'disconnected'>('all');

  useEffect(() => {
    loadNetworks();
  }, []);

  const loadNetworks = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:4000/api/affiliate/networks');
      const data = await response.json();
      setNetworks(data.networks || []);
    } catch (error) {
      console.error('Failed to load networks:', error);
      setNetworks([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredNetworks = networks.filter(network => {
    if (filter === 'all') return true;
    return network.status === filter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'disconnected':
        return <XCircle className="w-5 h-5 text-gray-400" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected':
        return (
          <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold rounded-full">
            Connected
          </span>
        );
      case 'disconnected':
        return (
          <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400 text-xs font-semibold rounded-full">
            Not Connected
          </span>
        );
      case 'pending':
        return (
          <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-semibold rounded-full">
            Pending
          </span>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Affiliate Networks</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage your connected affiliate networks
          </p>
        </div>
        
        {/* Filter buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            All ({networks.length})
          </button>
          <button
            onClick={() => setFilter('connected')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'connected'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Connected ({networks.filter(n => n.status === 'connected').length})
          </button>
          <button
            onClick={() => setFilter('disconnected')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'disconnected'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            Available ({networks.filter(n => n.status === 'disconnected').length})
          </button>
        </div>
      </div>

      {/* Networks grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNetworks.map(network => (
          <div
            key={network.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-200 dark:border-gray-700"
          >
            {/* Network header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-2xl">
                    {network.logo}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{network.name}</h3>
                    {getStatusBadge(network.status)}
                  </div>
                </div>
                {getStatusIcon(network.status)}
              </div>
            </div>

            {/* Network stats */}
            {network.status === 'connected' && (
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Package className="w-4 h-4" />
                    <span className="text-sm">Products</span>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {network.productsCount.toLocaleString()}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm">Earnings</span>
                  </div>
                  <span className="font-semibold text-green-600 dark:text-green-400">
                    ${network.totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <button className="w-full mt-4 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium">
                  View Products
                </button>
              </div>
            )}

            {network.status === 'disconnected' && (
              <div className="p-6">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Connect this network to access thousands of products
                </p>
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Connect Network
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredNetworks.length === 0 && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No networks found</p>
        </div>
      )}
    </div>
  );
}
