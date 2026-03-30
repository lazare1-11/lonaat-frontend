"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Settings, Save, RefreshCw, Database, Key, Globe, Shield } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ConfigSettings {
  siteName: string;
  siteUrl: string;
  apiUrl: string;
  enableRegistration: boolean;
  enableEmailVerification: boolean;
  maintenanceMode: boolean;
  maxProductsPerUser: number;
  defaultCommissionRate: number;
}

export default function AdminConfigPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [config, setConfig] = useState<ConfigSettings>({
    siteName: 'LONAAT',
    siteUrl: 'http://localhost:3000',
    apiUrl: 'http://localhost:4000',
    enableRegistration: true,
    enableEmailVerification: false,
    maintenanceMode: false,
    maxProductsPerUser: 1000,
    defaultCommissionRate: 10
  });

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'admin') {
        router.replace('/dashboard');
        return;
      }
      loadConfig();
    }
  }, [authLoading, user, router]);

  const loadConfig = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiFetch('/admin/config');
      if (response.config) {
        setConfig(response.config);
      }
    } catch (err: any) {
      // Use default config if endpoint doesn't exist yet
      console.log('Using default config');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    
    try {
      await apiFetch('/admin/config', {
        method: 'PUT',
        body: JSON.stringify(config)
      });
      setSuccess('Configuration saved successfully');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key: keyof ConfigSettings, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold text-text">System Configuration</h1>
          </div>
          <p className="text-text/60">Manage system-wide settings and configurations</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-400">{error}</p>
          </div>
        )}
        
        {success && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-green-800 dark:text-green-400">{success}</p>
          </div>
        )}

        {/* Configuration Sections */}
        <div className="space-y-6">
          {/* General Settings */}
          <div className="bg-surface rounded-xl p-6 border border-primary/10">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-text">General Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">Site Name</label>
                <input
                  type="text"
                  value={config.siteName}
                  onChange={(e) => handleChange('siteName', e.target.value)}
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text mb-2">Site URL</label>
                <input
                  type="url"
                  value={config.siteUrl}
                  onChange={(e) => handleChange('siteUrl', e.target.value)}
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text mb-2">API URL</label>
                <input
                  type="url"
                  value={config.apiUrl}
                  onChange={(e) => handleChange('apiUrl', e.target.value)}
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-surface rounded-xl p-6 border border-primary/10">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-text">Security & Access</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-text">Enable Registration</label>
                  <p className="text-xs text-text/60">Allow new users to register</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.enableRegistration}
                  onChange={(e) => handleChange('enableRegistration', e.target.checked)}
                  className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-text">Email Verification</label>
                  <p className="text-xs text-text/60">Require email verification for new accounts</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.enableEmailVerification}
                  onChange={(e) => handleChange('enableEmailVerification', e.target.checked)}
                  className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-sm font-medium text-text">Maintenance Mode</label>
                  <p className="text-xs text-text/60">Disable public access to the site</p>
                </div>
                <input
                  type="checkbox"
                  checked={config.maintenanceMode}
                  onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                  className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Product Settings */}
          <div className="bg-surface rounded-xl p-6 border border-primary/10">
            <div className="flex items-center gap-2 mb-4">
              <Database className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-text">Product Settings</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">Max Products Per User</label>
                <input
                  type="number"
                  value={config.maxProductsPerUser}
                  onChange={(e) => handleChange('maxProductsPerUser', parseInt(e.target.value))}
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-text mb-2">Default Commission Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={config.defaultCommissionRate}
                  onChange={(e) => handleChange('defaultCommissionRate', parseFloat(e.target.value))}
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Configuration
              </>
            )}
          </button>
          
          <button
            onClick={loadConfig}
            disabled={loading || saving}
            className="flex items-center gap-2 px-6 py-3 bg-surface border border-primary/20 text-text rounded-lg hover:bg-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className="w-5 h-5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
