"use client";

import { useState, useEffect } from 'react';
import { Search, Filter, ExternalLink } from 'lucide-react';
import { api } from '@/utils/api';

// Product interface matching backend StandardProduct
interface Product {
  id: string;
  title: string;
  price: number;
  commission: number;
  network: string;
  category: string;
  image?: string;
  link: string;
  description?: string;
  vendor?: string;
}

export default function ProductListing() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [availableNetworks, setAvailableNetworks] = useState<string[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, searchQuery ? 500 : 0);
    
    return () => clearTimeout(timer);
  }, [selectedNetwork, selectedCategory, searchQuery]);

  const loadProducts = async () => {
    console.log('📡 PRODUCT LISTING - Loading products from API');
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (selectedNetwork) params.append('network', selectedNetwork);
      if (selectedCategory) params.append('category', selectedCategory);
      if (searchQuery) params.append('search', searchQuery);
      params.append('limit', '50');

      const data = await api.get<{ data: Product[]; total: number; pagination: any }>(
        `/api/products?${params}`
      );

      console.log('🔍 API RESPONSE:', data);
      
      // Map backend response to frontend format
      const backendProducts = data.data || [];
      const mappedProducts = backendProducts.map((p: any) => ({
        id: p.id.toString(),
        title: p.name || p.title,
        price: parseFloat(p.price) || 0,
        commission: parseFloat(p.commission) || parseFloat(p.commissionRate) || 0,
        network: p.network || 'Unknown',
        category: p.category || 'General',
        image: p.imageUrl || p.image_url || p.image,
        link: p.affiliateLink || p.affiliate_link || p.link,
        description: p.description,
        vendor: p.vendor || p.network
      }));
      
      console.log('🔄 MAPPED PRODUCTS:', mappedProducts);
      setProducts(mappedProducts);
      
      // Extract networks from products
      const networks = [...new Set(mappedProducts.map(p => p.network))];
      setAvailableNetworks(networks);
    } catch (err) {
      console.error('❌ PRODUCT LISTING - Failed to load products:', err);
      setError(err instanceof Error ? err.message : 'Failed to load products');
      
      // Fallback to empty array on error
      setProducts([]);
      setAvailableNetworks([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = async (product: Product) => {
    try {
      console.log('🔗 PRODUCT CLICK - Tracking click for:', product.title);

      // Track click via API first
      const token = localStorage.getItem('token');
      if (token) {
        try {
          await api.post('/api/click', {
            product_id: product.id,
            product_name: product.title,
            affiliate_link: product.link,
            network: product.network
          }, { requireAuth: true });
          console.log('✅ Click tracked successfully');
        } catch (trackErr) {
          console.warn('⚠️ Failed to track click:', trackErr);
        }
      } else {
        console.warn('⚠️ No token found, click not tracked');
      }

      // Always redirect to affiliate link
      console.log('🔄 Redirecting to affiliate link:', product.link);
      window.open(product.link, '_blank');
    } catch (err) {
      console.error('❌ PRODUCT CLICK - Error:', err);
      // Fallback: open original link if anything fails
      console.warn('⚠️ Falling back to direct link');
      window.open(product.link, '_blank');
    }
  };

  const categories = ['Marketing', 'Software', 'Design', 'Health', 'Finance', 'Electronics'];

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 animate-pulse">
            <div className="flex gap-4">
              <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with search and filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              id="product-search"
              name="productSearch"
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Search products"
            />
          </div>

          {/* Network filter */}
          {availableNetworks.length > 0 && (
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={selectedNetwork}
                onChange={(e) => setSelectedNetwork(e.target.value)}
                className="pl-10 pr-8 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
              >
                <option value="">All Networks</option>
                {availableNetworks.map(network => (
                  <option key={network} value={network}>{network}</option>
                ))}
              </select>
            </div>
          )}

          {/* Category filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="pl-10 pr-8 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active filters */}
        {(selectedNetwork || selectedCategory || searchQuery) && (
          <div className="flex items-center gap-2 mt-4">
            <span className="text-sm text-gray-500 dark:text-gray-400">Active filters:</span>
            {searchQuery && (
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-sm rounded-full">
                Search: {searchQuery}
              </span>
            )}
            {selectedNetwork && (
              <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-sm rounded-full">
                {selectedNetwork}
              </span>
            )}
            {selectedCategory && (
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm rounded-full">
                {selectedCategory}
              </span>
            )}
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedNetwork('');
                setSelectedCategory('');
              }}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600 dark:text-gray-400">
          Found <span className="font-semibold text-gray-900 dark:text-white">{products.length}</span> products
        </p>
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {(() => {
          console.log("RENDER PRODUCTS:", products.length, products);
          return null;
        })()}
        {products.map(product => (
          <div
            key={product.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden border border-gray-200 dark:border-gray-700"
          >
            <div className="p-6">
              <div className="flex gap-4">
                {/* Product image */}
                <div className="w-24 h-24 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden bg-gray-100 dark:bg-gray-700">
                  {product.image ? (
                    <img 
                      src={product.image} 
                      alt={product.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement!.innerHTML = '<span class="text-3xl">📦</span>';
                      }}
                    />
                  ) : (
                    <span className="text-3xl">📦</span>
                  )}
                </div>

                {/* Product info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
                      {product.title}
                    </h3>
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold rounded whitespace-nowrap">
                      {product.network}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
                    {product.description}
                  </p>

                  {/* Network badge */}
                  <div className="mb-3">
                    <span className="inline-block bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 text-xs px-2 py-1 rounded-full font-medium">
                      {product.network}
                    </span>
                  </div>

                  {/* Price and commission */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">Price</div>
                      <div className="text-lg font-bold text-gray-900 dark:text-white">
                        ${product.price.toFixed(2)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500 dark:text-gray-400">Commission</div>
                      <div className="text-lg font-bold text-green-600 dark:text-green-400">
                        ${product.commission.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <a 
                  href={product.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    handleProductClick(product);
                  }}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-center"
                >
                  <ExternalLink className="w-4 h-4" />
                  Visit Store
                </a>
                <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium">
                  Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-12">
          <Search className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No products found</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedNetwork('');
              setSelectedCategory('');
            }}
            className="mt-4 text-blue-600 dark:text-blue-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
