"use client";

import { useState, useEffect } from 'react';
import DashboardLayout from "@/layouts/DashboardLayout";
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, DollarSign, CreditCard, Smartphone, Bitcoin, Clock, CheckCircle, XCircle, AlertCircle, Plus, History, Settings } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface WalletData {
  id: string;
  balance: number;
  totalEarned: number;
  totalWithdrawn: number;
  currency: string;
  updatedAt: string;
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  reference: string | null;
  status: string;
  createdAt: string;
  metadata?: any;
}

interface Withdrawal {
  id: string;
  amount: number;
  method: string;
  recipientInfo: any;
  status: string;
  adminNote: string | null;
  processedAt: string | null;
  createdAt: string;
}

interface CommissionRate {
  id: string;
  entityType: string;
  entityTypeValue: string | null;
  rate: number;
  isActive: boolean;
}

export default function FinancialDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'withdrawals' | 'commissions'>('overview');
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [commissionRates, setCommissionRates] = useState<CommissionRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showWithdrawForm, setShowWithdrawForm] = useState(false);
  const [showCommissionForm, setShowCommissionForm] = useState(false);

  // Form states
  const [withdrawForm, setWithdrawForm] = useState({
    amount: '',
    method: 'MTN',
    recipientInfo: ''
  });

  const [commissionForm, setCommissionForm] = useState({
    entityType: 'booking',
    entityTypeValue: '',
    rate: ''
  });

  useEffect(() => {
    fetchWallet();
    if (activeTab === 'transactions') fetchTransactions();
    if (activeTab === 'withdrawals') fetchWithdrawals();
    if (activeTab === 'commissions') fetchCommissionRates();
  }, [activeTab]);

  const fetchWallet = async () => {
    try {
      const response = await apiClient('/api/financial/wallet');
      if (response.success) {
        setWallet(response.wallet);
      }
    } catch (err: any) {
      console.error('Error fetching wallet:', err);
      setError('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await apiClient('/financial/transactions?limit=50');
      if (response.success) {
        setTransactions(response.transactions);
      }
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      setError('Failed to load transactions');
    }
  };

  const fetchWithdrawals = async () => {
    try {
      const response = await apiClient('/financial/withdrawals');
      if (response.success) {
        setWithdrawals(response.withdrawals);
      }
    } catch (err: any) {
      console.error('Error fetching withdrawals:', err);
      setError('Failed to load withdrawals');
    }
  };

  const fetchCommissionRates = async () => {
    try {
      const response = await apiClient('/financial/commission-rates');
      if (response.success) {
        setCommissionRates(response.rates);
      }
    } catch (err: any) {
      console.error('Error fetching commission rates:', err);
      setError('Failed to load commission rates');
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const recipientInfo = withdrawForm.method === 'Crypto' 
        ? { walletAddress: withdrawForm.recipientInfo }
        : { phoneNumber: withdrawForm.recipientInfo };

      const response = await apiClient('/financial/withdraw', {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(withdrawForm.amount),
          method: withdrawForm.method,
          recipientInfo
        })
      });

      if (response.success) {
        setShowWithdrawForm(false);
        setWithdrawForm({ amount: '', method: 'MTN', recipientInfo: '' });
        fetchWallet();
        if (activeTab === 'withdrawals') fetchWithdrawals();
      } else {
        setError(response.error || 'Failed to submit withdrawal');
      }
    } catch (err: any) {
      console.error('Error submitting withdrawal:', err);
      setError('Failed to submit withdrawal');
    }
  };

  const handleAddCommissionRate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiClient('/financial/commission-rates', {
        method: 'POST',
        body: JSON.stringify({
          entityType: commissionForm.entityType,
          entityTypeValue: commissionForm.entityTypeValue || null,
          rate: parseFloat(commissionForm.rate)
        })
      });

      if (response.success) {
        setShowCommissionForm(false);
        setCommissionForm({ entityType: 'booking', entityTypeValue: '', rate: '' });
        fetchCommissionRates();
      } else {
        setError(response.error || 'Failed to add commission rate');
      }
    } catch (err: any) {
      console.error('Error adding commission rate:', err);
      setError('Failed to add commission rate');
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'earning': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'withdrawal': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'commission': return <DollarSign className="w-4 h-4 text-purple-600" />;
      case 'payment': return <CreditCard className="w-4 h-4 text-blue-600" />;
      default: return <Wallet className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'failed': return <AlertCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'MTN':
      case 'Orange':
        return <Smartphone className="w-4 h-4 text-blue-600" />;
      case 'Crypto':
        return <Bitcoin className="w-4 h-4 text-orange-600" />;
      default:
        return <CreditCard className="w-4 h-4 text-gray-600" />;
    }
  };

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
          <h1 className="text-2xl font-bold">Financial Dashboard</h1>
          {activeTab === 'withdrawals' && (
            <button
              onClick={() => setShowWithdrawForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Request Withdrawal
            </button>
          )}
          {activeTab === 'commissions' && (
            <button
              onClick={() => setShowCommissionForm(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Add Commission Rate
            </button>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-500 hover:text-red-700">×</button>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-3 font-medium flex items-center gap-2 ${
                activeTab === 'overview'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Wallet className="w-4 h-4" />
              Overview
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`px-6 py-3 font-medium flex items-center gap-2 ${
                activeTab === 'transactions'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <History className="w-4 h-4" />
              Transactions
            </button>
            <button
              onClick={() => setActiveTab('withdrawals')}
              className={`px-6 py-3 font-medium flex items-center gap-2 ${
                activeTab === 'withdrawals'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              Withdrawals
            </button>
            <button
              onClick={() => setActiveTab('commissions')}
              className={`px-6 py-3 font-medium flex items-center gap-2 ${
                activeTab === 'commissions'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Settings className="w-4 h-4" />
              Commissions
            </button>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && wallet && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Current Balance */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Current Balance</h3>
                <Wallet className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {wallet.balance.toLocaleString()} {wallet.currency}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Last updated: {new Date(wallet.updatedAt).toLocaleDateString()}
              </div>
            </div>

            {/* Total Earned */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Total Earned</h3>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-600">
                {wallet.totalEarned.toLocaleString()} {wallet.currency}
              </div>
              <div className="flex items-center text-xs text-gray-500 mt-1">
                <ArrowUpRight className="w-3 h-3" />
                Lifetime earnings
              </div>
            </div>

            {/* Total Withdrawn */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Total Withdrawn</h3>
                <TrendingDown className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-600">
                {wallet.totalWithdrawn.toLocaleString()} {wallet.currency}
              </div>
              <div className="flex items-center text-xs text-gray-500 mt-1">
                <ArrowDownRight className="w-3 h-3" />
                Lifetime withdrawals
              </div>
            </div>
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Transaction History</h2>
            </div>
            <div className="divide-y">
              {transactions.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No transactions found
                </div>
              ) : (
                transactions.map((transaction) => (
                  <div key={transaction.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getTransactionIcon(transaction.type)}
                        <div>
                          <div className="font-medium">{transaction.description || transaction.type}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-semibold ${
                          transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.amount > 0 ? '+' : ''}{transaction.amount.toLocaleString()} {wallet?.currency}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          {getStatusIcon(transaction.status)}
                          {transaction.status}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Withdrawal History</h2>
            </div>
            <div className="divide-y">
              {withdrawals.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No withdrawal requests found
                </div>
              ) : (
                withdrawals.map((withdrawal) => (
                  <div key={withdrawal.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getMethodIcon(withdrawal.method)}
                        <div>
                          <div className="font-medium">Withdrawal via {withdrawal.method}</div>
                          <div className="text-sm text-gray-500">
                            {new Date(withdrawal.createdAt).toLocaleDateString()}
                          </div>
                          {withdrawal.recipientInfo && (
                            <div className="text-xs text-gray-500">
                              {withdrawal.recipientInfo.phoneNumber || withdrawal.recipientInfo.walletAddress}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-red-600">
                          -{withdrawal.amount.toLocaleString()} {wallet?.currency}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          {getStatusIcon(withdrawal.status)}
                          {withdrawal.status}
                        </div>
                        {withdrawal.adminNote && (
                          <div className="text-xs text-gray-500 mt-1">
                            Note: {withdrawal.adminNote}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Commissions Tab */}
        {activeTab === 'commissions' && (
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Commission Rates</h2>
            </div>
            <div className="divide-y">
              {commissionRates.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  No commission rates configured
                </div>
              ) : (
                commissionRates.map((rate) => (
                  <div key={rate.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium capitalize">{rate.entityType}</div>
                        {rate.entityTypeValue && (
                          <div className="text-sm text-gray-500">{rate.entityTypeValue}</div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-purple-600">
                          {rate.rate}%
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          {rate.isActive ? (
                            <>
                              <CheckCircle className="w-3 h-3" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" />
                              Inactive
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Withdrawal Form Modal */}
        {showWithdrawForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Request Withdrawal</h2>
              <form onSubmit={handleWithdraw}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Amount (XAF)</label>
                  <input
                    type="number"
                    required
                    min="500"
                    max={wallet?.balance || 0}
                    value={withdrawForm.amount}
                    onChange={(e) => setWithdrawForm({...withdrawForm, amount: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="Minimum: 500 XAF"
                  />
                  {wallet && (
                    <div className="text-xs text-gray-500 mt-1">
                      Available: {wallet.balance.toLocaleString()} XAF
                    </div>
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Withdrawal Method</label>
                  <select
                    value={withdrawForm.method}
                    onChange={(e) => setWithdrawForm({...withdrawForm, method: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="MTN">MTN Mobile Money</option>
                    <option value="Orange">Orange Money</option>
                    <option value="Crypto">Cryptocurrency</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    {withdrawForm.method === 'Crypto' ? 'Wallet Address' : 'Phone Number'}
                  </label>
                  <input
                    type="text"
                    required
                    value={withdrawForm.recipientInfo}
                    onChange={(e) => setWithdrawForm({...withdrawForm, recipientInfo: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder={withdrawForm.method === 'Crypto' ? '0x...' : '+237...'}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Submit Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWithdrawForm(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Commission Rate Form Modal */}
        {showCommissionForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add Commission Rate</h2>
              <form onSubmit={handleAddCommissionRate}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Entity Type</label>
                  <select
                    value={commissionForm.entityType}
                    onChange={(e) => setCommissionForm({...commissionForm, entityType: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="booking">Booking</option>
                    <option value="product">Product</option>
                    <option value="service">Service</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Entity Type Value (Optional)</label>
                  <input
                    type="text"
                    value={commissionForm.entityTypeValue}
                    onChange={(e) => setCommissionForm({...commissionForm, entityTypeValue: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="e.g., property, automobile, electronics"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Commission Rate (%)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    step="0.1"
                    value={commissionForm.rate}
                    onChange={(e) => setCommissionForm({...commissionForm, rate: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="5.0"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                  >
                    Add Rate
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCommissionForm(false)}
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
