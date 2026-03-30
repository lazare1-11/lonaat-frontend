"use client";

import DashboardLayout from "@/layouts/DashboardLayout";
import { useState, useEffect } from "react";
import { Clock, CheckCircle, XCircle, AlertCircle, RefreshCw, Eye, Trash2 } from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/apiClient";

interface Queue {
  id: string;
  userId: string;
  contentId?: string;
  content: string;
  status: 'pending' | 'posted' | 'failed';
  platform: string;
  scheduledAt?: string;
  postedAt?: string;
  error?: string;
  createdAt: string;
}

export default function QueuePage() {
  useAuthGuard();
  
  const [queues, setQueues] = useState<Queue[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [selectedQueue, setSelectedQueue] = useState<Queue | null>(null);

  useEffect(() => {
    loadQueues();
  }, [filter]);

  const loadQueues = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const response = await apiClient(`/queue/list${params}`, {
        method: 'GET'
      });

      if (response && response.success) {
        setQueues(response.queues || []);
      }
    } catch (error) {
      console.error('❌ Failed to load queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async (id: string) => {
    try {
      const response = await apiClient('/queue/retry', {
        method: 'POST',
        body: JSON.stringify({ id })
      });

      if (response && response.success) {
        loadQueues();
      }
    } catch (error) {
      console.error('❌ Failed to retry queue item:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this queue item?')) return;
    
    try {
      const response = await apiClient('/queue/delete', {
        method: 'POST',
        body: JSON.stringify({ id })
      });

      if (response && response.success) {
        loadQueues();
      }
    } catch (error) {
      console.error('❌ Failed to delete queue item:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'posted':
        return 'text-green-600 bg-green-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'posted':
        return <CheckCircle className="w-4 h-4" />;
      case 'failed':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const stats = {
    total: (queues || []).length,
    pending: (queues || []).filter(q => q.status === 'pending').length,
    posted: (queues || []).filter(q => q.status === 'posted').length,
    failed: (queues || []).filter(q => q.status === 'failed').length,
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading queue...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Content Queue</h1>
            <p className="text-gray-600">Manage your scheduled and published content</p>
          </div>
          <button
            onClick={loadQueues}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="text-gray-400">
                <AlertCircle className="w-8 h-8" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <div className="text-yellow-400">
                <Clock className="w-8 h-8" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Posted</p>
                <p className="text-2xl font-bold text-green-600">{stats.posted}</p>
              </div>
              <div className="text-green-400">
                <CheckCircle className="w-8 h-8" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
              </div>
              <div className="text-red-400">
                <XCircle className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex gap-2">
            {['all', 'pending', 'posted', 'failed'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg capitalize ${
                  filter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Queue Items */}
        <div className="bg-white rounded-lg shadow">
          {queues.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No queue items</h3>
              <p className="text-gray-600">
                {filter === 'all' 
                  ? 'Your content queue is empty' 
                  : `No ${filter} items in queue`
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Platform
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Scheduled
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Posted
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {(queues || []).map((queue) => (
                    <tr key={queue.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded capitalize">
                          {queue.platform}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(queue.status)}`}>
                          {getStatusIcon(queue.status)}
                          <span className="ml-1 capitalize">{queue.status}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {queue.scheduledAt ? new Date(queue.scheduledAt).toLocaleString() : 'Immediate'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {queue.postedAt ? new Date(queue.postedAt).toLocaleString() : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(queue.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedQueue(queue)}
                            className="text-blue-600 hover:text-blue-900"
                            title="View content"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {queue.status === 'failed' && (
                            <button
                              onClick={() => handleRetry(queue.id)}
                              className="text-yellow-600 hover:text-yellow-900"
                              title="Retry"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(queue.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Content Modal */}
        {selectedQueue && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Content Details</h2>
                <button
                  onClick={() => setSelectedQueue(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Platform</h3>
                  <p className="capitalize">{selectedQueue.platform}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Status</h3>
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedQueue.status)}`}>
                    {getStatusIcon(selectedQueue.status)}
                    <span className="ml-1 capitalize">{selectedQueue.status}</span>
                  </span>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Content</h3>
                  <div className="bg-gray-50 p-3 rounded-lg text-sm whitespace-pre-wrap">
                    {selectedQueue.content}
                  </div>
                </div>
                
                {selectedQueue.error && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1 text-red-600">Error</h3>
                    <div className="bg-red-50 p-3 rounded-lg text-sm text-red-800">
                      {selectedQueue.error}
                    </div>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Created</h3>
                    <p className="text-sm">{new Date(selectedQueue.createdAt).toLocaleString()}</p>
                  </div>
                  {selectedQueue.scheduledAt && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-1">Scheduled</h3>
                      <p className="text-sm">{new Date(selectedQueue.scheduledAt).toLocaleString()}</p>
                    </div>
                  )}
                  {selectedQueue.postedAt && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-700 mb-1">Posted</h3>
                      <p className="text-sm">{new Date(selectedQueue.postedAt).toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
