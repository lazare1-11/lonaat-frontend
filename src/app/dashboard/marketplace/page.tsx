"use client";

import { useState, useEffect, useMemo } from 'react';
import DashboardLayout from "@/layouts/DashboardLayout";
import { Plus, Search, Filter, Sparkles, Trash2, Edit, Eye, MousePointer, Star, Package, DollarSign, Tag } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number | null;
  category: string;
  tags: string[];
  images: string[];
  isActive: boolean;
  featured: boolean;
  views: number;
  clicks: number;
  createdAt: string;
  updatedAt: string;
}

interface AffiliateProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  image: string;
  affiliateLink: string;
  network: string;
  category: string;
  ad_copy?: string;
}

interface SocialAccount {
  id: string;
  platform: string;
  username: string;
  profileUrl: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function MarketplacePage() {
  const [activeTab, setActiveTab] = useState<'my-products' | 'affiliate-products'>('my-products');
  const [products, setProducts] = useState<Product[]>([]);
  const [affiliateProducts, setAffiliateProducts] = useState<AffiliateProduct[]>([]);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSocialForm, setShowSocialForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [promotingProduct, setPromotingProduct] = useState<string | null>(null);
  const [promotionResults, setPromotionResults] = useState<any>(null);
  const [promotionLoading, setPromotionLoading] = useState(false);

  // Form states
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    tags: '',
    images: ''
  });

  const [socialForm, setSocialForm] = useState({
    platform: 'tiktok',
    username: '',
    profileUrl: ''
  });

  const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Books', 'Toys', 'Health', 'Other'];

  useEffect(() => {
    let mounted = true;
    
    const fetchData = async () => {
      if (!mounted) return;
      
      if (activeTab === 'my-products') {
        await Promise.all([fetchMyProducts(), fetchSocialAccounts()]);
      } else {
        await fetchAffiliateProducts();
      }
    };
    
    fetchData();
    
    return () => {
      mounted = false;
    };
  }, [activeTab]); // Only re-fetch when tab changes

  const fetchMyProducts = async () => {
    try {
      setLoading(true);
      const response = await apiClient('/marketplace/my-products');
      
      if (response.success) {
        setProducts(response.products);
      } else {
        setError('Failed to load products');
      }
    } catch (err: any) {
      console.error('Error fetching products:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchAffiliateProducts = async () => {
    try {
      // Don't reset products immediately to prevent flicker
      setLoading(true);
      setError(null);
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🛒 FETCHING AFFILIATE PRODUCTS');
      
      const response = await apiClient('/api/products');
      
      console.log('📦 Response received:', response);
      console.log('📊 Products count:', response?.products?.length || 0);
      console.log('📈 Total in DB:', response?.totalInDb || 0);
      console.log('✅ Active in DB:', response?.activeInDb || 0);
      
      if (response && response.products) {
        console.log('✅ Setting', response.products.length, 'affiliate products');
        // Sort by ID for stable rendering
        const sortedProducts = [...response.products].sort((a, b) => 
          String(a.id).localeCompare(String(b.id))
        );
        setAffiliateProducts(sortedProducts);
        
        if (response.products.length === 0) {
          console.warn('⚠️ No products returned from API');
          setError('No affiliate products available. Database may be empty.');
        }
      } else {
        console.error('❌ Invalid response format:', response);
        setError('Failed to load affiliate products - Invalid response format');
      }
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    } catch (err: any) {
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.error('❌ AFFILIATE PRODUCTS FETCH ERROR');
      console.error('Error type:', err.name);
      console.error('Error message:', err.message);
      console.error('Error status:', err.status);
      console.error('Full error:', err);
      console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      
      setError(`Failed to load affiliate products: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchSocialAccounts = async () => {
    try {
      const response = await apiClient('/marketplace/social-accounts');
      
      if (response.success) {
        setSocialAccounts(response.socialAccounts);
      }
    } catch (err: any) {
      console.error('Error fetching social accounts:', err);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const productData = {
        name: productForm.name,
        description: productForm.description,
        price: productForm.price ? parseFloat(productForm.price) : null,
        category: productForm.category,
        tags: (productForm.tags || '').split(',').map(tag => tag.trim()).filter(tag => tag),
        images: (productForm.images || '').split(',').map(img => img.trim()).filter(img => img)
      };

      const response = await apiClient('/marketplace/my-products', {
        method: 'POST',
        body: JSON.stringify(productData)
      });

      if (response.success) {
        setShowAddForm(false);
        setProductForm({ name: '', description: '', price: '', category: '', tags: '', images: '' });
        fetchMyProducts();
      } else {
        setError(response.error || 'Failed to create product');
      }
    } catch (err: any) {
      console.error('Error creating product:', err);
      setError('Failed to create product');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await apiClient(`/marketplace/my-products/${id}`, {
        method: 'DELETE'
      });

      if (response.success) {
        fetchMyProducts();
      } else {
        setError(response.error || 'Failed to delete product');
      }
    } catch (err: any) {
      console.error('Error deleting product:', err);
      setError('Failed to delete product');
    }
  };

  const handleSaveSocialAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await apiClient('/marketplace/social-accounts', {
        method: 'POST',
        body: JSON.stringify(socialForm)
      });

      if (response.success) {
        setShowSocialForm(false);
        setSocialForm({ platform: 'tiktok', username: '', profileUrl: '' });
        fetchSocialAccounts();
      } else {
        setError(response.error || 'Failed to save social account');
      }
    } catch (err: any) {
      console.error('Error saving social account:', err);
      setError('Failed to save social account');
    }
  };

  const handlePromoteProduct = async (productId: string) => {
    try {
      setPromotionLoading(true);
      setPromotingProduct(productId);

      const response = await apiClient(`/marketplace/promote/${productId}`, {
        method: 'POST',
        body: JSON.stringify({ platforms: ['tiktok', 'instagram', 'twitter', 'whatsapp'] })
      });

      if (response.success) {
        setPromotionResults(response);
      } else {
        setError(response.error || 'Failed to generate promotion content');
      }
    } catch (err: any) {
      console.error('Error promoting product:', err);
      setError('Failed to generate promotion content');
    } finally {
      setPromotionLoading(false);
      setPromotingProduct(null);
    }
  };

  const handleCopyContent = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      alert('Content copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy content:', err);
    }
  };

  const getPlatformUrl = (platform: string, username: string) => {
    switch (platform) {
      case 'tiktok': return `https://tiktok.com/@${username}`;
      case 'instagram': return `https://instagram.com/${username}`;
      case 'twitter': return `https://twitter.com/${username}`;
      case 'facebook': return `https://facebook.com/${username}`;
      default: return '#';
    }
  };

  // Memoize filtered products to prevent flicker
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    }).sort((a, b) => {
      // Stable sort by ID to prevent position changes
      return a.id.localeCompare(b.id);
    });
  }, [products, searchTerm, selectedCategory]);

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
          <h1 className="text-2xl font-bold">Marketplace</h1>
          <div className="flex gap-3">
            {activeTab === 'my-products' && (
              <>
                <button
                  onClick={() => setShowSocialForm(true)}
                  className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Social Accounts
                </button>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('my-products')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'my-products'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              My Products ({products.length})
            </button>
            <button
              onClick={() => setActiveTab('affiliate-products')}
              className={`px-6 py-3 font-medium ${
                activeTab === 'affiliate-products'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Affiliate Products ({affiliateProducts.length})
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

        {/* Search and Filter */}
        {activeTab === 'my-products' && (
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* My Products Tab */}
        {activeTab === 'my-products' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                {/* Product Image */}
                <div className="h-48 bg-gray-100 relative">
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = "/images/default.svg"; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  {product.featured && (
                    <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      Featured
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-blue-600 font-bold">
                      {product.price ? `${product.price.toLocaleString()} XAF` : 'Contact for price'}
                    </div>
                    <div className="text-xs text-gray-500">{product.category}</div>
                  </div>

                  {/* Tags */}
                  {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {product.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          #{tag}
                        </span>
                      ))}
                      {product.tags.length > 3 && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          +{product.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex gap-4 text-xs text-gray-500 mb-3">
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {product.views}
                    </div>
                    <div className="flex items-center gap-1">
                      <MousePointer className="w-3 h-3" />
                      {product.clicks}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePromoteProduct(product.id)}
                      disabled={promotionLoading && promotingProduct === product.id}
                      className="flex-1 px-3 py-2 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-1"
                    >
                      <Sparkles className="w-4 h-4" />
                      {promotionLoading && promotingProduct === product.id ? 'Generating...' : 'Promote'}
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="px-3 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Affiliate Products Tab */}
        {activeTab === 'affiliate-products' && (
          <div>
            {/* Debug Info */}
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800">
                <strong>Debug Info:</strong> {affiliateProducts.length} products loaded
              </p>
              {error && (
                <p className="text-sm text-red-600 mt-2">
                  <strong>Error:</strong> {error}
                </p>
              )}
            </div>
            
            {affiliateProducts.length === 0 && !loading && (
              <div className="text-center py-12 bg-gray-50 rounded-lg">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No Affiliate Products Available</h3>
                <p className="text-gray-500 mb-4">The products database appears to be empty.</p>
                <p className="text-sm text-gray-400">Check backend logs for more details.</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {affiliateProducts.length > 0 && affiliateProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                {/* Product Image */}
                <div className="h-48 bg-gray-100 relative">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.src = "/images/default.svg"; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                    {product.network}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{product.title}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-blue-600 font-bold">
                      {product.price.toLocaleString()} {product.currency}
                    </div>
                    <div className="text-xs text-gray-500">{product.category}</div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <a
                      href={product.affiliateLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-3 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700 text-center"
                    >
                      View Product
                    </a>
                    <button
                      onClick={() => handlePromoteProduct(product.id)}
                      disabled={promotionLoading && promotingProduct === product.id}
                      className="px-3 py-2 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          </div>
        )}

        {/* Empty State */}
        {((activeTab === 'my-products' && filteredProducts.length === 0) ||
          (activeTab === 'affiliate-products' && affiliateProducts.length === 0)) && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {activeTab === 'my-products' ? 'No products yet' : 'No affiliate products available'}
            </h3>
            <p className="text-gray-600 mb-6">
              {activeTab === 'my-products' 
                ? 'Add your first product to get started with the marketplace.'
                : 'Check back later for affiliate products.'
              }
            </p>
            {activeTab === 'my-products' && (
              <button
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Add Your First Product
              </button>
            )}
          </div>
        )}

        {/* Add Product Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">Add New Product</h2>
              <form onSubmit={handleCreateProduct}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Price (XAF)</label>
                    <input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                      placeholder="Leave empty for contact price"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Category *</label>
                    <select
                      required
                      value={productForm.category}
                      onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    >
                      <option value="">Select category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={productForm.tags}
                      onChange={(e) => setProductForm({...productForm, tags: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                      placeholder="tag1, tag2, tag3"
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    rows={4}
                    placeholder="Describe your product..."
                  />
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium mb-1">Images (comma-separated URLs)</label>
                  <textarea
                    value={productForm.images}
                    onChange={(e) => setProductForm({...productForm, images: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    rows={2}
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                  />
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Create Product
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

        {/* Social Accounts Modal */}
        {showSocialForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add Social Account</h2>
              <form onSubmit={handleSaveSocialAccount}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Platform</label>
                  <select
                    value={socialForm.platform}
                    onChange={(e) => setSocialForm({...socialForm, platform: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="tiktok">TikTok</option>
                    <option value="instagram">Instagram</option>
                    <option value="twitter">Twitter</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Username *</label>
                  <input
                    type="text"
                    required
                    value={socialForm.username}
                    onChange={(e) => setSocialForm({...socialForm, username: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="@username"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Profile URL (optional)</label>
                  <input
                    type="url"
                    value={socialForm.profileUrl}
                    onChange={(e) => setSocialForm({...socialForm, profileUrl: e.target.value})}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:border-blue-600"
                    placeholder="https://tiktok.com/@username"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                  >
                    Save Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSocialForm(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Promotion Results Modal */}
        {promotionResults && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">AI Promotion Results</h2>
                <button
                  onClick={() => setPromotionResults(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>

              {/* Product Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold mb-2">{promotionResults.product.name}</h3>
                <p className="text-gray-600 text-sm mb-2">{promotionResults.product.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-blue-600 font-bold">
                    {promotionResults.product.price ? `${promotionResults.product.price.toLocaleString()} XAF` : 'Contact for price'}
                  </span>
                  <span className="text-gray-500">{promotionResults.product.category}</span>
                </div>
              </div>

              {/* Social Accounts */}
              {promotionResults.socialAccounts.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-3">Your Social Accounts</h3>
                  <div className="flex gap-2">
                    {promotionResults.socialAccounts.map((account: any) => (
                      <a
                        key={account.platform}
                        href={getPlatformUrl(account.platform, account.username)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                      >
                        @{account.username}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Generated Content */}
              <div className="space-y-4">
                <h3 className="font-semibold">Generated Content</h3>
                {Object.entries(promotionResults.promotionContent).map(([platform, content]: [string, any]) => (
                  <div key={platform} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium capitalize">{platform}</h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleCopyContent(content.copyText || content.fallbackContent)}
                          className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                        >
                          Copy
                        </button>
                        {getPlatformUrl(platform, 'yourusername') !== '#' && (
                          <a
                            href={getPlatformUrl(platform, 'yourusername')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
                          >
                            Open
                          </a>
                        )}
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded p-3">
                      <pre className="whitespace-pre-wrap text-sm">{content.copyText || content.fallbackContent}</pre>
                    </div>
                    {!content.success && (
                      <div className="text-xs text-orange-600 mt-2">
                        ⚠️ {content.error} - Using fallback content
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
