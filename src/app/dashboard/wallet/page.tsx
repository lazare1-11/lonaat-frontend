"use client";

import { useState, useEffect } from 'react';
import DashboardLayout from "@/layouts/DashboardLayout";
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Plus, Minus, History, DollarSign, Eye, EyeOff, Coins, ShoppingCart } from 'lucide-react';
import { apiFetch } from "@/lib/api";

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

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [tokenBalance, setTokenBalance] = useState<TokenBalance | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showDeductForm, setShowDeductForm] = useState(false);
  const [showBuyTokensForm, setShowBuyTokensForm] = useState(false);
  const [showBalance, setShowBalance] = useState(true);

  // Form states
  const [addForm, setAddForm] = useState({
    amount: '',
    description: '',
    reference: ''
  });

  const [deductForm, setDeductForm] = useState({
    amount: '',
    description: '',
    reference: ''
  });

  const [buyTokensForm, setBuyTokensForm] = useState({
    tokens: ''
  });

  useEffect(() => {
    fetchWallet();
    fetchTokenBalance();
    fetchTransactions();
  }, []);

  const fetchWallet = async () => {
    try {
      const data = await apiFetch('/api/wallet');
      // Handle both direct wallet object and wrapped response
      if (data.success && data.wallet) {
        setWallet(data.wallet);
      } else if (data && data.balance !== undefined) {
        setWallet(data);
      }
    } catch (err: any) {
      console.error('Error fetching wallet:', err);
      setError('Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const fetchTokenBalance = async () => {
    try {
      const response = await apiFetch('/api/tokens/balance');
      if (response.success) {
        setTokenBalance(response.balance);
      }
    } catch (err: any) {
      console.error('Error fetching token balance:', err);
      setError('Failed to load token balance');
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await apiFetch('/api/wallet/transactions?limit=20');
      if (response.success) {
        setTransactions(response.transactions);
      }
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      setError('Failed to load transactions');
    }
  };

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiFetch('/api/wallet/add', {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(addForm.amount),
          description: addForm.description || 'Manual deposit',
          reference: addForm.reference || null
        })
      });

      if (response.success) {
        setShowAddForm(false);
        setAddForm({ amount: '', description: '', reference: '' });
        fetchWallet();
        fetchTransactions();
      } else {
        setError(response.error || 'Failed to add funds');
      }
    } catch (err: any) {
      console.error('Error adding funds:', err);
      setError('Failed to add funds');
    }
  };

  const handleDeductFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiFetch('/api/wallet/deduct', {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(deductForm.amount),
          description: deductForm.description || 'Manual withdrawal',
          reference: deductForm.reference || null
        })
      });

      if (response.success) {
        setShowDeductForm(false);
        setDeductForm({ amount: '', description: '', reference: '' });
        fetchWallet();
        fetchTransactions();
      } else {
        setError(response.error || 'Failed to deduct funds');
      }
    } catch (err: any) {
      console.error('Error deducting funds:', err);
      setError('Failed to deduct funds');
    }
  };

  const handleBuyTokens = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiFetch('/api/tokens/buy', {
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
        fetchTransactions();
      } else {
        setError(response.error || 'Failed to buy tokens');
      }
    } catch (err: any) {
      console.error('Error buying tokens:', err);
      setError('Failed to buy tokens');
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
          <h1 className="text-2xl font-bold">Wallet</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Funds
            </button>
            <button
              onClick={() => setShowBuyTokensForm(true)}
              className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 flex items-center gap-2"
            >
              <Coins className="w-4 h-4" />
              Buy Tokens
            </button>
            <button
              onClick={() => setShowDeductForm(true)}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-2"
            >
              <Minus className="w-4 h-4" />
              Deduct Funds
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-500 hover:text-red-700">×</button>
          </div>
        )}

        {/* Wallet Overview */}
        {wallet && (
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
                {showBalance ? `${wallet.balance.toLocaleString()} ${wallet.currency}` : '••••••'}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                Last updated: {new Date(wallet.updatedAt).toLocaleDateString()}
              </div>
            </div>

            {/* Token Balance */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Token Balance</h3>
                <Coins className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-3xl font-bold text-purple-600">
                {wallet.tokens.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500 mt-2">
                {tokenBalance ? `${tokenBalance.pricing.tokenPrice} ${wallet.currency} per token` : 'Loading...'}
              </div>
            </div>

            {/* Total Earned */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-600">Total Earned</h3>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-600">
                {wallet.totalEarned.toLocaleString()} {wallet.currency}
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
                {wallet.totalWithdrawn.toLocaleString()} {wallet.currency}
              </div>
              <div className="flex items-center text-xs text-gray-500 mt-2">
                <ArrowDownRight className="w-3 h-3" />
                Lifetime withdrawals
              </div>
            </div>
          </div>
        )}

        {/* Transaction History */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History className="w-5 h-5" />
              Transaction History
            </h2>
            <button
              onClick={fetchTransactions}
              className="text-blue-600 hover:text-blue-700 text-sm"
            >
              Refresh
            </button>
          </div>
          <div className="divide-y">
            {transactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No transactions found
              </div>
            ) : (
              (transactions || []).map((transaction) => (
                <div key={transaction.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(transaction.type)}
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
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold ${
                        transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount.toLocaleString()} {wallet?.currency}
                      </div>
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

        {/* Add Funds Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add Funds</h2>
              <form onSubmit={handleAddFunds}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Amount ({wallet?.currency})</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={addForm.amount}
                    onChange={(e) => setAddForm({...addForm, amount: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="0.00"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                  <input
                    type="text"
                    value={addForm.description}
                    onChange={(e) => setAddForm({...addForm, description: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="e.g., Salary payment"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Reference (Optional)</label>
                  <input
                    type="text"
                    value={addForm.reference}
                    onChange={(e) => setAddForm({...addForm, reference: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="e.g., INV-001"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Add Funds
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Deduct Funds Modal */}
        {showDeductForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Deduct Funds</h2>
              <form onSubmit={handleDeductFunds}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Amount ({wallet?.currency})</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    max={wallet?.balance || 0}
                    step="0.01"
                    value={deductForm.amount}
                    onChange={(e) => setDeductForm({...deductForm, amount: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="0.00"
                  />
                  {wallet && (
                    <div className="text-xs text-gray-500 mt-1">
                      Available: {wallet.balance.toLocaleString()} {wallet.currency}
                    </div>
                  )}
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                  <input
                    type="text"
                    value={deductForm.description}
                    onChange={(e) => setDeductForm({...deductForm, description: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="e.g., Purchase payment"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Reference (Optional)</label>
                  <input
                    type="text"
                    value={deductForm.reference}
                    onChange={(e) => setDeductForm({...deductForm, reference: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="e.g., ORD-001"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Deduct Funds
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDeductForm(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Buy Tokens Modal */}
        {showBuyTokensForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Buy Tokens</h2>
              {tokenBalance && (
                <div className="mb-4 p-3 bg-purple-50 rounded-lg">
                  <div className="text-sm text-purple-700">
                    <div className="font-medium">Token Pricing:</div>
                    <div>1 Token = {tokenBalance.pricing.tokenPrice} {tokenBalance.currency}</div>
                    <div className="text-xs mt-1">
                      Min: {tokenBalance.pricing.minTokens} tokens | Max: {tokenBalance.pricing.maxTokens} tokens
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
                    min={tokenBalance?.pricing.minTokens || 1}
                    max={tokenBalance?.pricing.maxTokens || 10000}
                    value={buyTokensForm.tokens}
                    onChange={(e) => setBuyTokensForm({...buyTokensForm, tokens: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                    placeholder="Enter number of tokens"
                  />
                  {tokenBalance && buyTokensForm.tokens && (
                    <div className="text-xs text-gray-500 mt-1">
                      Total cost: {(parseInt(buyTokensForm.tokens) * tokenBalance.pricing.tokenPrice).toLocaleString()} {tokenBalance.currency}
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
