'use client';

import { useState } from 'react';

export default function AISystemPage() {
  const [loading, setLoading] = useState(false);
  const [debugResult, setDebugResult] = useState<any>(null);
  const [auditResult, setAuditResult] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [memory, setMemory] = useState<any>(null);
  const [error, setError] = useState<string>('');

  const runDebugPipeline = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:4000/api/ai-system/pipeline/debug', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error('Failed to run debug pipeline');
      
      const data = await response.json();
      setDebugResult(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const runAuditPipeline = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:4000/api/ai-system/pipeline/audit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error('Failed to run audit pipeline');
      
      const data = await response.json();
      setAuditResult(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:4000/api/ai-system/logs?type=error&limit=10', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch logs');
      
      const data = await response.json();
      setLogs(data.logs || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchMemory = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:4000/api/ai-system/memory', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch memory');
      
      const data = await response.json();
      setMemory(data.memory);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">AI System Dashboard</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Pipelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Debug Pipeline</h2>
          <button
            onClick={runDebugPipeline}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 mb-4"
          >
            {loading ? 'Running...' : 'Run Debug Pipeline'}
          </button>
          
          {debugResult && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">
                Errors Analyzed: {debugResult.errorsAnalyzed}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                Suggestions: {debugResult.suggestions?.length || 0}
              </p>
              {debugResult.suggestions?.length > 0 && (
                <div className="mt-2 space-y-2">
                  {debugResult.suggestions.map((s: any, i: number) => (
                    <div key={i} className="bg-gray-50 p-3 rounded text-sm">
                      <p className="font-semibold text-red-600">{s.error}</p>
                      <p className="text-green-600 mt-1">{s.suggestion}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Audit Pipeline</h2>
          <button
            onClick={runAuditPipeline}
            disabled={loading}
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:bg-gray-400 mb-4"
          >
            {loading ? 'Running...' : 'Run Audit Pipeline'}
          </button>
          
          {auditResult && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">
                Total Issues: {auditResult.totalIssues}
              </p>
              <p className="text-sm text-gray-600">
                Duplicate Services: {auditResult.duplicateServices?.length || 0}
              </p>
              <p className="text-sm text-gray-600">
                Duplicate Routes: {auditResult.duplicateRoutes?.length || 0}
              </p>
              <p className="text-sm text-gray-600">
                Duplicate Files: {auditResult.duplicateFiles?.length || 0}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* System Views */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">System Logs</h2>
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 disabled:bg-gray-400 mb-4"
          >
            {loading ? 'Loading...' : 'Fetch Logs'}
          </button>
          
          {logs.length > 0 && (
            <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
              {logs.map((log: any, i: number) => (
                <div key={i} className="bg-gray-50 p-3 rounded text-sm">
                  <p className="font-semibold text-gray-800">{log.message}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">System Memory</h2>
          <button
            onClick={fetchMemory}
            disabled={loading}
            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 disabled:bg-gray-400 mb-4"
          >
            {loading ? 'Loading...' : 'Fetch Memory'}
          </button>
          
          {memory && (
            <div className="mt-4">
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto max-h-96">
                {JSON.stringify(memory, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
