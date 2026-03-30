"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from "@/layouts/DashboardLayout";
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Plus, Minus, History, DollarSign, Eye, EyeOff, Coins, CreditCard, ArrowRight } from 'lucide-react';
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

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  reference: string | null;
  status: string;
  metadata: any;
  createdAt: string;
  updatedAt: string;
}

interface Withdrawal {
  id: string;
  amount: number;
  method: string;
  recipientInfo: any;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'failed';
  adminNote?: string;
  createdAt: string;
}

export default function FinanceCenterPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [tokenBalance, setTokenBalance] = useState<TokenBalance | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBalance, setShowBalance] = useState(true);
  const [showWithdrawalForm, setShowWithdrawalForm] = useState(false);
  const [withdrawalForm, setWithdrawalForm] = useState({
    amount: '',
    method: 'mobile_money',
    recipientInfo: {
      phoneNumber: ''
    }
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    // Only fetch data on client side and when authenticated
    if (typeof window !== 'undefined' && user) {
      fetchWallet();
      fetchTokenBalance();
      fetchTransactions();
      fetchWithdrawals();
    }
  }, [user]);

  const fetchWallet = async () => {
    try {
      console.log('🔍 DEBUG: Fetching wallet...');
      const response = await apiClient('/api/wallet');
      
      // Debug the response structure
      console.log('🔍 DEBUG: Wallet response:', {
        success: response?.success,
        hasWallet: !!response?.wallet,
        walletKeys: response?.wallet ? Object.keys(response.wallet) : 'N/A',
        walletType: typeof response?.wallet,
        walletBalance: response?.wallet?.balance,
        walletTokens: response?.wallet?.tokens
      });
      
      if (response?.success) {
        setWallet(response?.wallet || null);
      }
    } catch (err: any) {
      console.error('❌ Error fetching wallet:', err);
      console.log('🔍 DEBUG: Wallet error details:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      setError('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const fetchTokenBalance = async () => {
    try {
      console.log('🔍 DEBUG: Fetching token balance...');
      const response = await apiClient('/api/tokens/balance');
      
      // Debug the response structure
      console.log('🔍 DEBUG: Token balance response:', {
        success: response?.success,
        hasData: !!response?.data,
        dataKeys: response?.data ? Object.keys(response.data) : 'N/A',
        hasBalance: !!response?.data,
        balanceType: typeof response?.data,
        tokenCount: response?.data?.tokens,
        walletBalance: response?.data?.walletBalance
      });
      
      if (response?.success) {
        setTokenBalance(response?.data || null);
      }
    } catch (err: any) {
      console.error('❌ Error fetching token balance:', err);
      console.log('🔍 DEBUG: Token balance error details:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      setError('Failed to load token balance');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      console.log('🔍 DEBUG: Fetching transactions...');
      const response = await apiClient('/api/wallet/transactions?limit=10');
      
      // Debug the response structure
      console.log('🔍 DEBUG: Transactions response:', {
        success: response?.success,
        hasData: !!response?.data,
        dataKeys: response?.data ? Object.keys(response.data) : 'N/A',
        hasTransactions: !!response?.data?.transactions,
        transactionsType: Array.isArray(response?.data?.transactions) ? 'array' : typeof response?.data?.transactions,
        transactionsLength: Array.isArray(response?.data?.transactions) ? response.data.transactions.length : 'N/A'
      });
      
      if (response?.success) {
        setTransactions(response?.data?.transactions || []);
      }
    } catch (err: any) {
      console.error('❌ Error fetching transactions:', err);
      console.log('🔍 DEBUG: Transactions error details:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      setError('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchWithdrawals = async () => {
    try {
      const response = await apiClient('/withdrawals');
      if (response.success) {
        setWithdrawals(response.withdrawals);
      }
    } catch (err: any) {
      console.error('Error fetching withdrawals:', err);
      setError('Failed to load withdrawals');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiClient('/withdrawals/create', {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(withdrawalForm.amount),
          method: withdrawalForm.method,
          recipientInfo: withdrawalForm.recipientInfo
        })
      });
      
      if (response.success) {
        setShowWithdrawalForm(false);
        setWithdrawalForm({
          amount: '',
          method: 'mobile_money',
          recipientInfo: { phoneNumber: '' }
        });
        fetchWithdrawals();
        fetchWallet(); // Refresh wallet to show updated balance if needed
      }
    } catch (err: any) {
      console.error('Error creating withdrawal:', err);
      setError(err.message || 'Failed to create withdrawal request');
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earning': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'payment': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'withdrawal': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'commission': return <DollarSign className="w-4 h-4 text-purple-600" />;
      default: return <Wallet className="w-4 h-4 text-gray-600" />;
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

  if (authLoading) {
    return <div>Loading...</div>;
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Finance Center</h1>
          <div className="text-sm text-gray-500">
            Complete overview of your financial status
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-500 hover:text-red-700">×</button>
          </div>
        )}

        {/* Quick Stats Grid */}
        {!loading && wallet && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Current Balance */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Current Balance</h3>
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-blue-600" />
                  <button
                    onClick={() => setShowBalance(!showBalance)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="text-3xl font-bold text-blue-600">
                {showBalance ? ((wallet?.balance || 0)).toLocaleString() + ' ' + (wallet?.currency || 'XAF') : '••••••'}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Last updated: {wallet?.updatedAt ? new Date(wallet.updatedAt).toLocaleDateString() : 'Unknown'}
              </div>
            </div>

            {/* Token Balance */}
            <div className="bg-white rounded-lg shadow p-6">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="ml-2">Loading finance data...</span>
                </div>
              ) : error ? (
                <>
                  <div className="text-3xl font-bold text-purple-600">
                    {wallet.tokens.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    {tokenBalance ? (tokenBalance?.pricing?.tokenPrice || tokenBalance?.tokenPrice || 10) + ' ' + (wallet.currency || 'XAF') + ' per token' : 'Loading...'}
                  </div>
                </>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-gray-600">Token Balance</h3>
                    <Coins className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="text-3xl font-bold text-purple-600">
                    {(wallet.tokens || 0).toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    {tokenBalance ? (tokenBalance?.pricing?.tokenPrice || tokenBalance?.tokenPrice || 10) + ' ' + (wallet.currency || 'XAF') + ' per token' : 'Loading...'}
                  </div>
                </div>
              )}
            </div>

            {/* Total Earned */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Earned</h3>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-600">
                {((wallet?.totalEarned || 0)).toLocaleString()} {wallet?.currency || 'XAF'}
              </div>
              <div className="flex items-center text-xs text-gray-500 mt-2">
                <ArrowUpRight className="w-3 h-3" />
                Lifetime earnings
              </div>
            </div>

            {/* Total Withdrawn */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Withdrawn</h3>
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-3xl font-bold text-red-600">
                {((wallet?.totalWithdrawn || 0)).toLocaleString()} {wallet?.currency || 'XAF'}
              </div>
              <div className="flex items-center text-xs text-gray-500 mt-2">
                <ArrowDownRight className="w-3 h-3" />
                Lifetime withdrawals
              </div>
            </div>
          </div>
        )}
        
        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/dashboard/finance/wallet" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Wallet</h3>
                  <p className="text-sm text-gray-600 mt-1">Manage your balance and funds</p>
                </div>
                <Wallet className="w-8 h-8 text-blue-600" />
              </div>
              <div className="mt-4 flex items-center text-blue-600">
                <span className="text-sm font-medium">Manage Wallet</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </Link>

          <Link href="/dashboard/finance/tokens" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Tokens</h3>
                  <p className="text-sm text-gray-600 mt-1">Buy and manage tokens</p>
                </div>
                <Coins className="w-8 h-8 text-purple-600" />
              </div>
              <div className="mt-4 flex items-center text-purple-600">
                <span className="text-sm font-medium">Manage Tokens</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </Link>

          <Link href="/dashboard/finance/transactions" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Transactions</h3>
                  <p className="text-sm text-gray-600 mt-1">View all transaction history</p>
                </div>
                <History className="w-8 h-8 text-green-600" />
              </div>
              <div className="mt-4 flex items-center text-green-600">
                <span className="text-sm font-medium">View History</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </Link>

          <Link href="/dashboard/finance/payments" className="block">
            <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow cursor-pointer border-l-4 border-orange-500">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Payments</h3>
                  <p className="text-sm text-gray-600 mt-1">Add funds and manage payments</p>
                </div>
                <CreditCard className="w-8 h-8 text-orange-600" />
              </div>
              <div className="mt-4 flex items-center text-orange-600">
                <span className="text-sm font-medium">Manage Payments</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History className="w-5 h-5" />
              Recent Transactions
            </h2>
            <Link href="/dashboard/finance/transactions" className="text-blue-600 hover:text-blue-700 text-sm">
              View All
            </Link>
          </div>
          <div className="divide-y">
            {safeLength(transactions) === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No transactions found
              </div>
            ) : (
              (transactions || []).map((transaction) => (
                <div key={transaction.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(transaction?.type || 'unknown')}
                      <div>
                        <div className="font-medium">{transaction?.description || transaction?.type || 'Unknown'}</div>
                        <div className="text-sm text-gray-500">
                          {transaction?.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'Unknown date'} at {transaction?.createdAt ? new Date(transaction.createdAt).toLocaleTimeString() : 'Unknown time'}
                        </div>
                        {transaction?.reference && (
                          <div className="text-xs text-gray-400">
                            Ref: {transaction.reference}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${
                        (transaction?.amount || 0) > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {(transaction?.amount || 0) > 0 ? '+' : ''}{(transaction?.amount || 0).toLocaleString()} {wallet?.currency || 'XAF'}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        {getStatusIcon(transaction?.status || 'unknown')}
                        <span className="capitalize">{transaction?.status || 'unknown'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Withdrawal Form Modal */}
        {showWithdrawalForm && wallet && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Request Withdrawal</h2>
              
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-700">
                  <div className="font-medium">Available Balance:</div>
                  <div className="text-lg">{(wallet?.balance || 0).toLocaleString()} {wallet?.currency || 'XAF'}</div>
                </div>
              </div>
              
              <form onSubmit={handleWithdrawal}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Amount ({wallet?.currency || 'XAF'})</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={wallet?.balance || 0}
                    value={withdrawalForm.amount}
                    onChange={(e) => setWithdrawalForm({...withdrawalForm, amount: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                    placeholder="Enter amount"
                  />
                  {parseFloat(withdrawalForm.amount) > (wallet?.balance || 0) && (
                    <p className="text-red-500 text-xs mt-1">Amount exceeds available balance</p>
                  )}
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Withdrawal Method</label>
                  <select
                    value={withdrawalForm.method}
                    onChange={(e) => setWithdrawalForm({...withdrawalForm, method: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                  >
                    <option value="mobile_money">Mobile Money</option>
                    <option value="crypto">Cryptocurrency</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    {withdrawalForm.method === 'mobile_money' ? 'Phone Number' :
                     withdrawalForm.method === 'crypto' ? 'Wallet Address' :
                     'Bank Account Number'}
                  </label>
                  <input
                    type="text"
                    required
                    value={withdrawalForm.recipientInfo.phoneNumber}
                    onChange={(e) => setWithdrawalForm({
                      ...withdrawalForm, 
                      recipientInfo: { phoneNumber: e.target.value }
                    })}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                    placeholder={
                      withdrawalForm.method === 'mobile_money' ? '+237XXXXXXXXX' :
                      withdrawalForm.method === 'crypto' ? '0x...' :
                      'Account number'
                    }
                  />
                </div>
                
                <div className="mb-4">
                  <div className="text-sm text-gray-600">
                    <div className="font-medium mb-2">Important:</div>
                    <ul className="text-xs space-y-1">
                      <li>• Withdrawal requests are subject to admin approval</li>
                      <li>• Processing time: 24-48 hours</li>
                      <li>• Funds will be deducted only upon approval</li>
                      <li>• Minimum withdrawal: 1 {wallet?.currency || 'XAF'}</li>
                    </ul>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowWithdrawalForm(false)}
                    className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!withdrawalForm.amount || parseFloat(withdrawalForm.amount) > (wallet?.balance || 0)}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    Request Withdrawal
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
