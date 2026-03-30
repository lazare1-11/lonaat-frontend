"use client";

import { useState, useEffect } from 'react';
import DashboardLayout from "@/layouts/DashboardLayout";
import { History, TrendingUp, TrendingDown, Wallet, DollarSign, ArrowLeft, Filter, RefreshCw, Search } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";
import Link from "next/link";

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

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [transactions, filter, searchTerm]);

  const fetchTransactions = async () => {
    try {
      const response = await apiClient('/api/wallet/transactions?limit=100');
      if (response.success) {
        setTransactions(response.transactions);
      }
    } catch (err: any) {
      console.error('Error fetching transactions:', err);
      setError('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = [...transactions];

    // Filter by type
    if (filter !== 'all') {
      filtered = filtered.filter(t => t.type === filter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(t => 
        t.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.reference?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredTransactions(filtered);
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

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'earning': return 'text-green-600';
      case 'payment': return 'text-red-600';
      case 'withdrawal': return 'text-red-600';
      case 'commission': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const transactionTypes = [
    { value: 'all', label: 'All Transactions' },
    { value: 'earning', label: 'Earnings' },
    { value: 'payment', label: 'Payments' },
    { value: 'withdrawal', label: 'Withdrawals' },
    { value: 'commission', label: 'Commissions' }
  ];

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
          <span className="text-gray-600">Transactions</span>
        </div>

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Transaction History</h1>
          <button
            onClick={fetchTransactions}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
            <button onClick={() => setError(null)} className="ml-2 text-red-500 hover:text-red-700">×</button>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Type Filter */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="w-4 h-4 inline mr-2" />
                Transaction Type
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              >
                {transactionTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-2" />
                Search
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by description, reference, or type..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Results Count */}
          <div className="mt-4 text-sm text-gray-600">
            Showing {filteredTransactions.length} of {transactions.length} transactions
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History className="w-5 h-5" />
              All Transactions
            </h2>
          </div>
          
          {filteredTransactions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {transactions.length === 0 ? 'No transactions found' : 'No transactions match your filters'}
            </div>
          ) : (
            <div className="divide-y">
              {filteredTransactions.map((transaction) => (
                <div key={transaction.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTransactionIcon(transaction.type)}
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {transaction.description || transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(transaction.createdAt).toLocaleDateString()} at {new Date(transaction.createdAt).toLocaleTimeString()}
                        </div>
                        {transaction.reference && (
                          <div className="text-xs text-gray-400 mt-1">
                            Reference: {transaction.reference}
                          </div>
                        )}
                        {transaction.metadata?.action && (
                          <div className="text-xs text-blue-600 mt-1">
                            Action: {transaction.metadata.action.replace('_', ' ')}
                          </div>
                        )}
                        {transaction.metadata?.purpose && (
                          <div className="text-xs text-purple-600 mt-1">
                            Purpose: {transaction.metadata.purpose.replace('_', ' ')}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-semibold text-lg ${getTransactionTypeColor(transaction.type)}`}>
                        {transaction.amount > 0 ? '+' : ''}{transaction.amount.toLocaleString()}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        {getStatusIcon(transaction.status)}
                        <span className="capitalize">{transaction.status}</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-1 capitalize">
                        {transaction.type}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Total Transactions</div>
            <div className="text-2xl font-bold text-gray-900 mt-2">
              {transactions.length}
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Total Earnings</div>
            <div className="text-2xl font-bold text-green-600 mt-2">
              {transactions
                .filter(t => t.amount > 0)
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString()}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Total Payments</div>
            <div className="text-2xl font-bold text-red-600 mt-2">
              {Math.abs(transactions
                .filter(t => t.amount < 0)
                .reduce((sum, t) => sum + t.amount, 0))
                .toLocaleString()}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm font-medium text-gray-600">Net Balance</div>
            <div className="text-2xl font-bold text-blue-600 mt-2">
              {transactions
                .reduce((sum, t) => sum + t.amount, 0)
                .toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
