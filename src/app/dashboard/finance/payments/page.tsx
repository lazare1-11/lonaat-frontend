"use client";

import { useState, useEffect } from 'react';
import DashboardLayout from "@/layouts/DashboardLayout";
import { CreditCard, Plus, ArrowLeft, Wallet, TrendingUp, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";
import Link from "next/link";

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

interface PaymentMethod {
  id: string;
  name: string;
  type: string;
  icon: string;
  description: string;
  status: 'available' | 'coming-soon' | 'maintenance';
  minAmount: number;
  maxAmount: number;
  fee?: number;
}

export default function PaymentsPage() {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showAddFundsForm, setShowAddFundsForm] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [addFundsForm, setAddFundsForm] = useState({
    amount: '',
    description: '',
    reference: ''
  });

  // Available payment methods
  const paymentMethods: PaymentMethod[] = [
    {
      id: 'test-add',
      name: 'Test Add Funds',
      type: 'test',
      icon: '💰',
      description: 'Instant test deposit for development',
      status: 'available',
      minAmount: 100,
      maxAmount: 100000
    },
    {
      id: 'mobile-money',
      name: 'Mobile Money',
      type: 'mobile',
      icon: '📱',
      description: 'MTN and Orange Mobile Money',
      status: 'coming-soon',
      minAmount: 500,
      maxAmount: 500000,
      fee: 0.02
    },
    {
      id: 'crypto',
      name: 'Cryptocurrency',
      type: 'crypto',
      icon: '₿',
      description: 'Bitcoin, Ethereum, and other crypto',
      status: 'coming-soon',
      minAmount: 1000,
      maxAmount: 10000000
    },
    {
      id: 'bank-transfer',
      name: 'Bank Transfer',
      type: 'bank',
      icon: '🏦',
      description: 'Direct bank deposit',
      status: 'coming-soon',
      minAmount: 1000,
      maxAmount: 10000000
    }
  ];

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      const response = await apiClient('/wallet');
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

  const handleAddFunds = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedMethod) {
      setError('Please select a payment method');
      return;
    }

    try {
      const response = await apiClient('/wallet/add', {
        method: 'POST',
        body: JSON.stringify({
          amount: parseFloat(addFundsForm.amount),
          description: addFundsForm.description || `Deposit via ${selectedMethod.name}`,
          reference: addFundsForm.reference || `payment-${Date.now()}`
        })
      });

      if (response.success) {
        setShowAddFundsForm(false);
        setAddFundsForm({ amount: '', description: '', reference: '' });
        setSelectedMethod(null);
        fetchWallet();
        setSuccess('Funds added successfully!');
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(response.error || 'Failed to add funds');
      }
    } catch (err: any) {
      console.error('Error adding funds:', err);
      setError('Failed to add funds');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'coming-soon': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'maintenance': return <AlertCircle className="w-4 h-4 text-red-600" />;
      default: return <div className="w-4 h-4 bg-gray-400 rounded-full"></div>;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available': return 'Available';
      case 'coming-soon': return 'Coming Soon';
      case 'maintenance': return 'Maintenance';
      default: return 'Unknown';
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
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6">
          <Link href="/dashboard/finance" className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" />
            Finance Center
          </Link>
          <span className="text-gray-400">/</span>
          <span className="text-gray-600">Payments</span>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Payment Methods</h1>
          <button
            onClick={() => setShowAddFundsForm(true)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Funds
          </button>
        </div>

        {/* Current Balance Card */}
        {wallet && (
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-white/80 text-sm">Current Balance</div>
                <div className="text-white text-3xl font-bold mt-2">
                  {wallet.balance.toLocaleString()} {wallet.currency}
                </div>
                <div className="text-white/60 text-xs mt-2">
                  Last updated: {new Date(wallet.updatedAt).toLocaleDateString()}
                </div>
              </div>
              <Wallet className="w-16 h-16 text-white/20" />
            </div>
          </div>
        )}

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
            {success}
            <button onClick={() => setSuccess(null)} className="ml-2 text-green-500 hover:text-green-700">×</button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-500 hover:text-red-700">×</button>
          </div>
        )}

        {/* Payment Methods Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className={`bg-white rounded-lg shadow p-6 border-2 ${
                method.status === 'available' ? 'border-green-200 hover:border-green-400' : 'border-gray-200'
              } transition-all cursor-pointer`}
              onClick={() => method.status === 'available' && setSelectedMethod(method)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{method.icon}</div>
                  <div>
                    <h3 className="text-lg font-semibold">{method.name}</h3>
                    <div className="flex items-center gap-2 text-sm">
                      {getStatusIcon(method.status)}
                      <span className={`${
                        method.status === 'available' ? 'text-green-600' : 
                        method.status === 'coming-soon' ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {getStatusText(method.status)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 text-sm mb-4">{method.description}</p>
              
              <div className="flex justify-between items-center text-sm">
                <div>
                  <span className="text-gray-500">Min:</span>
                  <span className="font-medium ml-1">{method.minAmount.toLocaleString()} {wallet?.currency}</span>
                </div>
                <div>
                  <span className="text-gray-500">Max:</span>
                  <span className="font-medium ml-1">{method.maxAmount.toLocaleString()} {wallet?.currency}</span>
                </div>
              </div>
              
              {method.fee && (
                <div className="mt-2 text-sm text-orange-600">
                  Fee: {(method.fee * 100).toFixed(1)}%
                </div>
              )}
              
              {method.status === 'available' && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedMethod(method);
                    setShowAddFundsForm(true);
                  }}
                  className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Use This Method
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add Funds Modal */}
        {showAddFundsForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add Funds</h2>
              
              {selectedMethod && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{selectedMethod.icon}</div>
                    <div>
                      <div className="font-medium">{selectedMethod.name}</div>
                      <div className="text-sm text-gray-600">{selectedMethod.description}</div>
                    </div>
                  </div>
                </div>
              )}
              
              <form onSubmit={handleAddFunds}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">
                    Amount ({wallet?.currency})
                  </label>
                  <input
                    type="number"
                    required
                    min={selectedMethod?.minAmount || 100}
                    max={selectedMethod?.maxAmount || 100000}
                    step="0.01"
                    value={addFundsForm.amount}
                    onChange={(e) => setAddFundsForm({...addFundsForm, amount: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="0.00"
                  />
                  {selectedMethod && (
                    <div className="text-xs text-gray-500 mt-1">
                      Min: {selectedMethod.minAmount.toLocaleString()} | Max: {selectedMethod.maxAmount.toLocaleString()}
                    </div>
                  )}
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                  <input
                    type="text"
                    value={addFundsForm.description}
                    onChange={(e) => setAddFundsForm({...addFundsForm, description: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="e.g., Salary payment"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Reference (Optional)</label>
                  <input
                    type="text"
                    value={addFundsForm.reference}
                    onChange={(e) => setAddFundsForm({...addFundsForm, reference: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="e.g., INV-001"
                  />
                </div>
                
                {selectedMethod?.type === 'test' && (
                  <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
                    <div className="text-sm text-yellow-800">
                      <strong>Test Mode:</strong> This will instantly add funds to your wallet for testing purposes.
                    </div>
                  </div>
                )}
                
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Add Funds
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddFundsForm(false);
                      setSelectedMethod(null);
                      setAddFundsForm({ amount: '', description: '', reference: '' });
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Recent Deposits */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Quick Stats
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {wallet?.totalEarned.toLocaleString()} {wallet?.currency}
                </div>
                <div className="text-sm text-gray-600">Total Earned</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {wallet?.totalWithdrawn.toLocaleString()} {wallet?.currency}
                </div>
                <div className="text-sm text-gray-600">Total Withdrawn</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {wallet?.tokens.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">Available Tokens</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
