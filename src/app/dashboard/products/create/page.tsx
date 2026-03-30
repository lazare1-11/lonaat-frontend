"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/layouts/DashboardLayout';
import { Package, Plus, ArrowLeft, Save, Link as LinkIcon, DollarSign, Tag, Image as ImageIcon } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  commission: string;
  commissionRate: string;
  category: string;
  network: string;
  affiliateLink: string;
  imageUrl: string;
  vendor: string;
}

export default function CreateProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    price: '',
    commission: '',
    commissionRate: '',
    category: 'General',
    network: 'Direct',
    affiliateLink: '',
    imageUrl: '',
    vendor: ''
  });

  const categories = [
    'General',
    'Electronics',
    'Fashion',
    'Home & Garden',
    'Sports',
    'Books',
    'Toys',
    'Health',
    'Beauty',
    'Software',
    'Digital Products',
    'Services'
  ];

  const networks = [
    'Direct',
    'JVZoo',
    'WarriorPlus',
    'ClickBank',
    'Digistore24',
    'Impact',
    'AWIN',
    'Admitad',
    'ShareASale',
    'CJ Affiliate'
  ];

  const handleChange = (field: keyof ProductFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-calculate commission if price and rate are provided
    if (field === 'price' || field === 'commissionRate') {
      const price = field === 'price' ? parseFloat(value) : parseFloat(formData.price);
      const rate = field === 'commissionRate' ? parseFloat(value) : parseFloat(formData.commissionRate);
      
      if (!isNaN(price) && !isNaN(rate)) {
        const calculatedCommission = (price * rate / 100).toFixed(2);
        setFormData(prev => ({ ...prev, commission: calculatedCommission }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Validate required fields
      if (!formData.name || !formData.affiliateLink) {
        throw new Error('Product name and affiliate link are required');
      }

      // Prepare product data
      const productData = {
        name: formData.name,
        description: formData.description || '',
        price: parseFloat(formData.price) || 0,
        commission: parseFloat(formData.commission) || 0,
        commissionRate: parseFloat(formData.commissionRate) || 0,
        category: formData.category,
        network: formData.network,
        affiliateLink: formData.affiliateLink,
        imageUrl: formData.imageUrl || '',
        vendor: formData.vendor || formData.network,
        status: 'active'
      };

      // Create product via API
      const response = await apiFetch('/api/products', {
        method: 'POST',
        body: JSON.stringify(productData)
      });

      if (response.success || response.product) {
        // Redirect to products list on success
        router.push('/dashboard/my-products');
      } else {
        throw new Error(response.message || 'Failed to create product');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-text/60 hover:text-text mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>
          
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-text">Create New Product</h1>
              <p className="text-text/60 mt-1">Add a new affiliate product to your catalog</p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-surface rounded-xl p-6 border border-primary/10">
            <h2 className="text-xl font-semibold text-text mb-4">Basic Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Enter product name"
                  required
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Enter product description"
                  rows={4}
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">Network</label>
                  <select
                    value={formData.network}
                    onChange={(e) => handleChange('network', e.target.value)}
                    className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {networks.map(net => (
                      <option key={net} value={net}>{net}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Vendor/Brand</label>
                <input
                  type="text"
                  value={formData.vendor}
                  onChange={(e) => handleChange('vendor', e.target.value)}
                  placeholder="Enter vendor or brand name"
                  className="w-full px-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Pricing & Commission */}
          <div className="bg-surface rounded-xl p-6 border border-primary/10">
            <h2 className="text-xl font-semibold text-text mb-4">Pricing & Commission</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">Price ($)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40" />
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-10 pr-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Commission Rate (%)</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40" />
                  <input
                    type="number"
                    step="0.1"
                    value={formData.commissionRate}
                    onChange={(e) => handleChange('commissionRate', e.target.value)}
                    placeholder="0.0"
                    className="w-full pl-10 pr-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Commission ($)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40" />
                  <input
                    type="number"
                    step="0.01"
                    value={formData.commission}
                    onChange={(e) => handleChange('commission', e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-10 pr-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <p className="text-xs text-text/60 mt-1">Auto-calculated from price & rate</p>
              </div>
            </div>
          </div>

          {/* Links & Media */}
          <div className="bg-surface rounded-xl p-6 border border-primary/10">
            <h2 className="text-xl font-semibold text-text mb-4">Links & Media</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  Affiliate Link <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40" />
                  <input
                    type="url"
                    value={formData.affiliateLink}
                    onChange={(e) => handleChange('affiliateLink', e.target.value)}
                    placeholder="https://example.com/affiliate-link"
                    required
                    className="w-full pl-10 pr-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Image URL</label>
                <div className="relative">
                  <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-text/40" />
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => handleChange('imageUrl', e.target.value)}
                    placeholder="https://example.com/product-image.jpg"
                    className="w-full pl-10 pr-4 py-2 bg-background border border-primary/20 rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Create Product
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => router.back()}
              disabled={loading}
              className="px-6 py-3 bg-surface border border-primary/20 text-text rounded-lg hover:bg-background transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
