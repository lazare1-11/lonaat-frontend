"use client";

import { useState, useEffect, useRef } from 'react';
import DashboardLayout from "@/layouts/DashboardLayout";
import { Coins, ShoppingCart, TrendingUp, TrendingDown, History, ArrowLeft, Plus, Eye, EyeOff } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";
import Link from "next/link";
import { safeLength } from '@/utils/dataSanitizer';

interface WalletData {
  id: string;
  balance: number;
  tokens: number;
  totalEarned: number;
  totalWithdrawn: number;
  totalTokensBought: number;
  totalTokensSpent: number;
  currency: string;
  isActive: boolean;
  updatedAt: string;
}

interface TokenBalance {
  tokens: number;
  totalTokensBought: number;
  totalTokensSpent: number;
  walletBalance: number;
  currency: string;
  pricing: {
    tokenPrice: number;
    minTokens: number;
    maxTokens: number;
  };
}

interface TokenTransaction {
  id: string;
  type: string;
  tokens: number;
  amount: number;
  description: string | null;
  reference: string | null;
  status: string;
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

// Schema validation for data drift protection
function normalizeTokenBalance(data: any): TokenBalance {
  return {
    tokens: Number(data?.tokens ?? 0),
    totalTokensBought: Number(data?.totalTokensBought ?? 0),
    totalTokensSpent: Number(data?.totalTokensSpent ?? 0),
    walletBalance: Number(data?.walletBalance ?? 0),
    currency: data?.currency ?? 'XAF',
    pricing: data?.pricing ?? {
      tokenPrice: 10,
      minTokens: 1,
      maxTokens: 10000
    }
  };
}

export default function TokensPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [tokenBalance, setTokenBalance] = useState<TokenBalance>({
    tokens: 0,
    totalTokensBought: 0,
    totalTokensSpent: 0,
    walletBalance: 0,
    currency: 'XAF',
    pricing: {
      tokenPrice: 10,
      minTokens: 1,
      maxTokens: 10000
    }
  });
  const [tokenTransactions, setTokenTransactions] = useState<TokenTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBuyTokensForm, setShowBuyTokensForm] = useState(false);
  const [showBalance, setShowBalance] = useState(true);

  const [buyTokensForm, setBuyTokensForm] = useState({
    tokens: ''
  });

  // Protect against double rendering in React Strict Mode
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetchWallet();
    fetchTokenBalance();
    fetchTokenTransactions();
  }, []);

  const fetchWallet = async () => {
    try {
      const response = await apiClient('/api/wallet');
      if (response.success) {
        setWallet(response.wallet);
      }
    } catch (err: any) {
      console.error('Error fetching wallet:', err);
      setError('Failed to load wallet data');
    }
  };

  const fetchTokenBalance = async () => {
    try {
      const response = await apiClient('/api/tokens/balance');
      
      // Production logging for fallback scenarios
      if (!response.success) {
        console.warn('⚠️ Token API returned fallback data');
        // Check for explicit error signaling
        if (response.headers?.get('x-fallback') === 'true') {
          console.warn('🚨 Backend fallback triggered:', response.headers.get('x-fallback-reason'));
          // In production, send to monitoring service
          // sendToMonitoring('token-balance-fallback', {
          //   reason: response.headers.get('x-fallback-reason'),
          //   timestamp: response.timestamp
          // });
        }
      }
      
      // Schema validation for data drift protection
      const normalizedData = normalizeTokenBalance(response);
      setTokenBalance(normalizedData);
    } catch (err: any) {
      console.error('❌ Error fetching token balance:', err);
      console.warn('⚠️ Using safe fallback data');
      setError('Failed to load token balance');
      
      // Safe fallback - never crash
      setTokenBalance({
        tokens: 0,
        totalTokensBought: 0,
        totalTokensSpent: 0,
        walletBalance: 0,
        currency: 'XAF',
        pricing: {
          tokenPrice: 10,
          minTokens: 1,
          maxTokens: 10000
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTokenTransactions = async () => {
    try {
      console.log('🔍 DEBUG: Fetching token transactions...');
      const response = await apiClient('/api/tokens/transactions');
      
      // Debug the response structure
      console.log('🔍 DEBUG: Token transactions response:', {
        success: response?.success,
        hasData: !!response?.data,
        dataKeys: response?.data ? Object.keys(response.data) : 'N/A',
        hasTransactions: !!response?.data?.transactions,
        transactionsType: Array.isArray(response?.data?.transactions) ? 'array' : typeof response?.data?.transactions,
        transactionsLength: Array.isArray(response?.data?.transactions) ? response.data.transactions.length : 'N/A'
      });
      
      setTokenTransactions(response?.data?.transactions || []);
    } catch (err: any) {
      console.error('❌ Error fetching token transactions:', err);
      console.log('🔍 DEBUG: Token transactions error details:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      setError('Failed to load token transactions');
    }
  };

  const handleBuyTokens = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiClient('/api/tokens/buy', {
        method: 'POST',
        body: JSON.stringify({
          tokens: parseInt(buyTokensForm.tokens)
        })
      });

      if (response.success) {
        setShowBuyTokensForm(false);
        setBuyTokensForm({ tokens: '' });
        fetchWallet();
        fetchTokenBalance();
        fetchTokenTransactions();
      } else {
        setError(response.error || 'Failed to buy tokens');
      }
    } catch (err: any) {
      console.error('Error buying tokens:', err);
      setError('Failed to buy tokens');
    }
  };

  const getTokenIcon = (type: string) => {
    switch (type) {
      case 'buy': return <Plus className="w-4 h-4 text-green-600" />;
      case 'spend': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Coins className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <div className="w-2 h-2 bg-green-500 rounded-full"></div>;
      case 'pending': return <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>;
      case 'failed': return <div className="w-2 h-2 bg-red-500 rounded-full"></div>;
      default: return <div className="w-2 h-2 bg-gray-500 rounded-full"></div>;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6">
          <Link href="/dashboard/finance" className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Finance Center
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-600">Tokens</span>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Token Management</h1>
          <button
            onClick={() => setShowBuyTokensForm(true)}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 flex items-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            Buy Tokens
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-500 hover:text-red-700">×</button>
          </div>
        )}

        {/* Token Overview */}
        {wallet && tokenBalance && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Current Token Balance */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Token Balance</h3>
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-purple-600" />
                  <button
                    onClick={() => setShowBalance(!showBalance)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="text-3xl font-bold text-purple-600">
                {showBalance ? Number(tokenBalance?.tokens ?? 0).toLocaleString() : '••••••'}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Available for use
              </div>
            </div>

            {/* Token Value */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Token Value</h3>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-600">
                {(Number(tokenBalance?.tokens ?? 0) * Number(tokenBalance?.pricing?.tokenPrice ?? 10)).toLocaleString()} {tokenBalance?.currency || 'XAF'}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                {tokenBalance?.pricing?.tokenPrice || 10} {tokenBalance?.currency || 'XAF'} per token
              </div>
            </div>

            {/* Total Tokens Bought */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Bought</h3>
                <Plus className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-3xl font-bold text-blue-600">
                {Number(tokenBalance?.totalTokensBought ?? 0).toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Lifetime purchases
              </div>
            </div>

            {/* Total Tokens Spent */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Spent</h3>
                <TrendingDown className="w-5 h-5 text-orange-600" />
              </div>
              <div className="text-3xl font-bold text-orange-600">
                {Number(tokenBalance?.totalTokensSpent ?? 0).toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Used for AI & promotions
              </div>
            </div>
          </div>
        )}

        {/* Token Transaction History */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History className="w-5 h-5" />
              Token Transaction History
            </h2>
            <button
              onClick={fetchTokenTransactions}
              className="text-purple-600 hover:text-purple-700 text-sm"
            >
              Refresh
            </button>
          </div>
          <div className="divide-y">
            {safeLength(tokenTransactions) === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No token transactions found
              </div>
            ) : (
              tokenTransactions.map((transaction) => (
                <div key={transaction.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTokenIcon(transaction.type)}
                      <div>
                        <div className="font-medium">{transaction.description || transaction.type}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(transaction.createdAt).toLocaleDateString()} at {new Date(transaction.createdAt).toLocaleTimeString()}
                        </div>
                        {transaction.reference && (
                          <div className="text-xs text-gray-400">
                            Ref: {transaction.reference}
                          </div>
                        )}
                        {transaction.metadata?.purpose && (
                          <div className="text-xs text-purple-600">
                            Purpose: {transaction.metadata.purpose.replace('_', ' ')}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${
                        transaction.tokens > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.tokens > 0 ? '+' : ''}{transaction.tokens.toLocaleString()} tokens
                      </div>
                      {transaction.amount > 0 && (
                        <div className="text-xs text-gray-500">
                          {transaction.amount.toLocaleString()} {tokenBalance?.currency}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        {getStatusIcon(transaction.status)}
                        <span className="capitalize">{transaction.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Buy Tokens Modal */}
        {showBuyTokensForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Buy Tokens</h2>
              {tokenBalance && (
                <div className="mb-4 p-3 bg-purple-50 rounded-lg">
                  <div className="text-sm text-purple-700">
                    <div className="font-medium">Token Pricing:</div>
                    <div>1 Token = {tokenBalance?.pricing?.tokenPrice || 10} {tokenBalance?.currency || 'XAF'}</div>
                    <div className="text-xs mt-1">
                      Min: {tokenBalance?.pricing?.minTokens || 1} tokens | Max: {tokenBalance?.pricing?.maxTokens || 10000} tokens
                    </div>
                  </div>
                </div>
              )}
              <form onSubmit={handleBuyTokens}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Number of Tokens</label>
                  <input
                    type="number"
                    required
                    min={tokenBalance?.pricing?.minTokens ?? 1}
                    max={tokenBalance?.pricing?.maxTokens ?? 10000}
                    value={buyTokensForm.tokens}
                    onChange={(e) => setBuyTokensForm({...buyTokensForm, tokens: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                    placeholder="Enter number of tokens"
                  />
                  {tokenBalance && buyTokensForm.tokens && (
                    <div className="text-xs text-gray-500 mt-1">
                      Total cost: {(parseInt(buyTokensForm.tokens) * (tokenBalance?.pricing?.tokenPrice || 10)).toLocaleString()} {tokenBalance?.currency || 'XAF'}
                    </div>
                  )}
                </div>
                <div className="mb-4">
                  <div className="text-sm text-gray-600">
                    <div className="font-medium">Payment:</div>
                    <div>Tokens will be purchased from your wallet balance</div>
                    {wallet && (
                      <div className="text-xs mt-1">
                        Available balance: {wallet.balance.toLocaleString()} {wallet.currency}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                  >
                    Buy Tokens
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBuyTokensForm(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
