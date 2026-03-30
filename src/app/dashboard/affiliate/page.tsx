"use client";

import { useState, useEffect, useMemo } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/contexts/ToastContext";
import { CardSkeleton } from "@/components/LoadingSkeleton";
import { API_BASE_URL } from "@/config/api";
import { apiFetch } from "@/lib/api";
import { 
  Search, 
  Filter, 
  ShoppingBag, 
  DollarSign, 
  ExternalLink,
  TrendingUp,
  Star,
  Sparkles,
  Copy,
  X,
  Zap,
  CheckCircle2,
  TrendingUp as TrendingUpIcon
} from "lucide-react";

export default function AffiliatePage() {
  const { t } = useLanguage();
  const { showSuccess, showError } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availableNetworks, setAvailableNetworks] = useState<string[]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState("all");

  // AI Content Generation State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedPlatform, setSelectedPlatform] = useState('tiktok');
  const [selectedNiche, setSelectedNiche] = useState('make-money');
  const [aiContent, setAiContent] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [bulkContent, setBulkContent] = useState<any[]>([]);
  const [isBulkMode, setIsBulkMode] = useState(false);

  async function safeFetchProducts() {
    try {
      return await apiFetch('/products');
    } catch {
      return { products: [] };
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        limit: "50",
        ...(searchQuery && { q: searchQuery }),
        ...(selectedCategory !== "all" && { category: selectedCategory }),
        ...(selectedNetwork !== "all" && { network: selectedNetwork }),
      });

      const data = await safeFetchProducts();
      // Fix 5: Don't clear products before setting new ones (prevents UI dancing)
      if (data.products) {
        setProducts(data.products);
      }
      
    } catch (err) {
      console.error('Affiliate fetch error:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch only
  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = ["all", "Electronics", "Fitness", "Food", "Home"];
  const priceRanges = [
    { value: "all", label: "All Prices" },
    { value: "0-50", label: "Under $50" },
    { value: "50-100", label: "$50-$100" },
    { value: "100+", label: "Over $100" }
  ];

  const filteredProducts = useMemo(() => {
    // FULL fallback - ensure we always have an array
    if (!products || !Array.isArray(products)) {
      console.warn("⚠️ Products is not an array:", products);
      return [];
    }
    
    return products.filter(product => {
      if (!product) return false;
      
      const title = product.name || product.title || '';
      const description = product.description || '';
      const category = product.category || '';
      const price = Number(product.price) || 0;
      
      const matchesSearch = searchQuery === '' || 
        title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = selectedCategory === "all" || category === selectedCategory;
      
      const matchesPrice = priceRange === "all" || 
        (priceRange === "0-50" && price < 50) ||
        (priceRange === "50-100" && price >= 50 && price <= 100) ||
        (priceRange === "100+" && price > 100);
      
      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [products, searchQuery, selectedCategory, priceRange]);

  // Error boundary - check for critical errors
  if (error) {
    console.error("🚨 Critical error in affiliate page:", error);
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-8 max-w-md">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-red-400 mb-2">Error Loading Products</h2>
              <p className="text-red-300 mb-4">{error}</p>
              <button
                onClick={fetchProducts}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const handleProductClick = async (product: any) => {
    try {
      const response = await fetch('http://localhost:4000/api/track/product-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          network: product.network,
          userId: null
        })
      });

      const result = await response.json();

      if (result.success) {
        console.log("✅ Click tracked:", result.clickId);
      } else {
        console.error("❌ Tracking failed:", result);
      }

    } catch (error) {
      console.error("❌ Click tracking error:", error);
    }

    // ALWAYS redirect AFTER tracking attempt
    window.location.href = product.affiliateLink || product.affiliate_link;
  };

  const handleCopyLink = (productTitle: string) => {
    showSuccess(`Affiliate link copied for ${productTitle}`);
  };

  // AI Content Generation Functions
  const handlePromoteWithAI = (product: any) => {
    setSelectedProduct(product);
    setAiContent(null);
    setAiError(null);
    setAiModalOpen(true);
  };

  const generateAIContent = async () => {
    if (!selectedProduct) return;
    
    setAiLoading(true);
    setIsBulkMode(false);
    setAiError(null);
    setBulkContent([]);
    
    try {
      const response = await apiFetch('/api/ai/generate-content', {
        method: 'POST',
        body: JSON.stringify({
          product: {
            title: selectedProduct.title || selectedProduct.name,
            description: selectedProduct.description,
            price: selectedProduct.price,
            commission: selectedProduct.commission
          },
          platform: selectedPlatform,
          niche: selectedNiche
        })
      });

      if (!response.ok) {
        throw new Error(`AI generation failed: ${response.status}`);
      }

      const data = await response.json();
      setAiContent(data);
      
      // Save to history
      saveToHistory(data);
      
      showSuccess('AI content generated successfully!');
    } catch (err) {
      console.error('AI generation error:', err);
      setAiError(err instanceof Error ? err.message : 'Failed to generate AI content');
      showError('Failed to generate AI content. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const generateBulkContent = async () => {
    if (!selectedProduct) return;
    
    setAiLoading(true);
    setIsBulkMode(true);
    setAiError(null);
    setAiContent(null);
    
    try {
      const bulkResults = [];
      
      for (let i = 0; i < 5; i++) {
        const response = await apiFetch('/api/ai/generate-content', {
          method: 'POST',
          body: JSON.stringify({
            product: {
              title: selectedProduct.title || selectedProduct.name,
              description: selectedProduct.description,
              price: selectedProduct.price,
              commission: selectedProduct.commission
            },
            platform: selectedPlatform,
            niche: selectedNiche
          })
        });

        if (!response.ok) {
          throw new Error(`AI generation failed: ${response.status}`);
        }

        const data = await response.json();
        bulkResults.push(data);
        
        // Save each to history
        saveToHistory(data);
      }
      
      setBulkContent(bulkResults);
      showSuccess('5 viral posts generated successfully!');
    } catch (err) {
      console.error('Bulk generation error:', err);
      setAiError(err instanceof Error ? err.message : 'Failed to generate bulk content');
      showError('Failed to generate bulk content. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const saveToHistory = (data: any) => {
    try {
      const historyItem = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        script: data.content.script || data.content.caption || '',
        hook: data.content.hook || '',
        caption: data.content.caption || '',
        hashtags: data.content.hashtags || '',
        product: {
          title: selectedProduct.title || selectedProduct.name,
          price: selectedProduct.price,
          id: selectedProduct.id
        },
        platform: selectedPlatform,
        niche: selectedNiche,
        date: new Date().toISOString(),
        viralScore: (() => {
          const hook = data.content.hook || '';
          const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(hook);
          const hasNumbers = /\d/.test(hook);
          const hasCuriosity = /(how|why|what|secret|nobody|don't want)/i.test(hook);
          const hasUrgency = /(now|today|before|limited|don't miss)/i.test(hook);
          let score = 60;
          if (hasEmojis) score += 10;
          if (hasNumbers) score += 10;
          if (hasCuriosity) score += 15;
          if (hasUrgency) score += 5;
          return Math.min(score, 100);
        })()
      };
      
      const existingHistory = JSON.parse(localStorage.getItem('contentHistory') || '[]');
      existingHistory.unshift(historyItem);
      localStorage.setItem('contentHistory', JSON.stringify(existingHistory.slice(0, 100))); // Keep last 100
    } catch (error) {
      console.error('Failed to save to history:', error);
    }
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text).then(() => {
      showSuccess(`${type} copied to clipboard!`);
    }).catch(() => {
      showError('Failed to copy to clipboard');
    });
  };

  // Fix 6: Add loading guard
  if (loading && (!products || products.length === 0)) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text/60">Loading products...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Fallback for empty products
  if (!loading && (!products || products.length === 0)) {
    return (
      <DashboardLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="w-16 h-16 text-text/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-text mb-2">No affiliate products available</h2>
            <p className="text-text/60">Check back later for new products</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text mb-2">{t("affiliate.marketplace")}</h1>
            <p className="text-text/60">{t("affiliate.subtitle")}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 text-primary px-4 py-2 rounded-xl text-sm font-medium">
              {filteredProducts.length} {t("affiliate.products")}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text/50" />
                <input
                  id="affiliate-search"
                  name="affiliateSearch"
                  type="text"
                  placeholder={t("affiliate.search_products")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-surface border border-primary/20 rounded-xl text-text placeholder-text/50 focus:ring-2 focus:ring-primary focus:border-transparent"
                  aria-label="Search affiliate products"
                />
              </div>
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 bg-background/50 border border-primary/30 rounded-xl text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === "all" ? "All Categories" : category}
                </option>
              ))}
            </select>

            {/* Price Range Filter */}
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="px-4 py-3 bg-background/50 border border-primary/30 rounded-xl text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
            >
              {priceRanges.map(range => (
                <option key={range.value} value={range.value}>
                  {range.label}
                </option>
              ))}
            </select>

            {/* Network Filter */}
            {availableNetworks.length > 0 && (
              <select
                value={selectedNetwork}
                onChange={(e) => setSelectedNetwork(e.target.value)}
                className="px-4 py-3 bg-background/50 border border-primary/30 rounded-xl text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition"
              >
                <option value="all">All Networks</option>
                {availableNetworks.map(network => (
                  <option key={network} value={network}>
                    {network}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-red-400 rounded-full"></div>
              <div>
                <p className="text-red-400 font-medium">API Error</p>
                <p className="text-red-300 text-sm">{error}</p>
                <button
                  onClick={fetchProducts}
                  className="text-red-400 underline text-sm mt-1 hover:text-red-300"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : !filteredProducts || filteredProducts.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <ShoppingBag className="w-16 h-16 text-text/30 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-text mb-2">
                {error ? "No products available" : t("affiliate.no_products_found")}
              </h3>
              <p className="text-text/60">
                {error ? "There was an error loading products. Please try again." : "Try adjusting your filters or search terms"}
              </p>
              {error && (
                <button
                  onClick={fetchProducts}
                  className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Retry
                </button>
              )}
            </div>
          ) : (
            // SAFE mapping with comprehensive fallbacks
            filteredProducts?.map((product, index) => {
              // FULL fallback for product data
              if (!product) {
                console.warn(`⚠️ Product at index ${index} is null/undefined`);
                return null;
              }
              
              // Safe field extraction with defaults
              const title = product?.title || product?.name || "No title";
              const description = product?.description || "No description available";
              const price = Number(product?.price) || 0;
              const image = product?.image_url || product?.image || 'https://images.unsplash.com/photo-1603732553216-3c8a545a4f3a?w=400';
              const commission = Number(product?.commission) || 0;
              const rating = Number(product?.rating) || 0;
              const reviews = Number(product?.reviews) || 0;
              const network = product?.network || "Unknown";
              const category = product?.category || "General";
              
              return (
                <div 
                  key={product?.id || `product-${index}`}
                  onClick={(e) => {
                    // Only trigger if clicking on the card itself, not buttons
                    if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.card-content')) {
                      console.log("🎯 CARD CLICKED");
                      handleProductClick(product);
                    }
                  }}
                  className="bg-surface rounded-2xl shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-primary/10 overflow-hidden group cursor-pointer"
                  style={{ cursor: 'pointer' }}
                >
                  {/* Product Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={image} 
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1603732553216-3c8a545a4f3a?w=400';
                      }}
                    />
                    <div className="absolute top-3 right-3">
                      <div className="bg-accent/90 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium">
                        {commission}% {t("affiliate.commission")}
                      </div>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-5 card-content">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-semibold text-text line-clamp-2">{title}</h3>
                      {rating > 0 && (
                        <div className="flex items-center gap-1 text-xs text-text/60">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          {rating}
                        </div>
                      )}
                    </div>
                    
                    <p className="text-text/60 text-sm mb-4 line-clamp-2">{description}</p>
                    
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <div className="text-2xl font-bold text-primary">${price}</div>
                        {reviews > 0 && (
                          <div className="text-xs text-text/50">{reviews} reviews</div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full font-medium">
                          {network}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log("🎨 AI BUTTON CLICKED");
                          handlePromoteWithAI(product);
                        }}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-medium shadow-lg"
                      >
                        <Sparkles className="w-4 h-4" />
                        Promote with AI
                      </button>
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            console.log("🚀 VISIT PRODUCT BUTTON CLICKED");
                            handleProductClick(product);
                          }}
                          className="flex-1 flex items-center justify-center gap-2 bg-primary text-white py-2 px-3 rounded-lg hover:bg-primary/90 transition-colors text-sm"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Visit Product
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            console.log("📋 COPY LINK BUTTON CLICKED");
                            copyToClipboard(`${window.location.origin}/go/${product.id}`, 'Affiliate link');
                          }}
                          className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2 px-3 rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          <Copy className="w-3 h-3" />
                          Copy Link
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* AI Content Generation Modal */}
        {aiModalOpen && selectedProduct && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-surface rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-primary/20">
              {/* Modal Header */}
              <div className="sticky top-0 bg-surface border-b border-primary/20 p-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-text flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-purple-500" />
                    AI Content Generator
                  </h2>
                  <p className="text-text/60 text-sm mt-1">
                    {selectedProduct.title || selectedProduct.name}
                  </p>
                </div>
                <button
                  onClick={() => setAiModalOpen(false)}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-text/60 hover:text-red-500" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                {/* Platform Selector */}
                <div>
                  <label className="block text-sm font-semibold text-text mb-3">Select Platform</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'tiktok', label: 'TikTok' },
                      { value: 'youtube-shorts', label: 'YouTube Shorts' },
                      { value: 'instagram-reels', label: 'Instagram Reels' }
                    ].map((platform) => (
                      <button
                        key={platform.value}
                        onClick={() => setSelectedPlatform(platform.value)}
                        className={`py-3 px-4 rounded-xl font-medium transition-all ${
                          selectedPlatform === platform.value
                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                            : 'bg-background border border-primary/30 text-text hover:border-primary/50'
                        }`}
                      >
                        {platform.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Niche Selector */}
                <div>
                  <label className="block text-sm font-semibold text-text mb-3">Select Niche</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'make-money', label: '💰 Make Money', emoji: '💰' },
                      { value: 'fitness', label: '💪 Fitness', emoji: '💪' },
                      { value: 'tech', label: '🚀 Tech', emoji: '🚀' },
                      { value: 'business', label: '💼 Business', emoji: '💼' }
                    ].map((niche) => (
                      <button
                        key={niche.value}
                        onClick={() => setSelectedNiche(niche.value)}
                        className={`py-3 px-4 rounded-xl font-medium transition-all ${
                          selectedNiche === niche.value
                            ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                            : 'bg-background border border-primary/30 text-text hover:border-primary/50'
                        }`}
                      >
                        {niche.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Generate Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={generateAIContent}
                    disabled={aiLoading}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {aiLoading && !isBulkMode ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        Generate 1 Post
                      </>
                    )}
                  </button>
                  <button
                    onClick={generateBulkContent}
                    disabled={aiLoading}
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-4 px-6 rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {aiLoading && isBulkMode ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5" />
                        Generate 5 Posts
                      </>
                    )}
                  </button>
                </div>

                {/* Error Display */}
                {aiError && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                    <p className="text-red-400 text-sm">{aiError}</p>
                  </div>
                )}

                {/* Generated Content Display */}
                {aiContent && aiContent.content && (
                  <div className="space-y-4">
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                      <p className="text-green-400 text-sm font-medium">✅ Content generated successfully!</p>
                    </div>

                    {/* Hook Section */}
                    {aiContent.content.hook && (
                      <div className="bg-background rounded-xl p-5 border border-primary/20">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-text flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-500" />
                            Hook (Attention Grabber)
                          </h3>
                          <button
                            onClick={() => copyToClipboard(aiContent.content.hook, 'Hook')}
                            className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                          >
                            <Copy className="w-3 h-3" />
                            Copy
                          </button>
                        </div>
                        <p className="text-text/80 whitespace-pre-wrap">{aiContent.content.hook}</p>
                      </div>
                    )}

                    {/* Script/Caption Section */}
                    {(aiContent.content.script || aiContent.content.caption) && (
                      <div className="bg-background rounded-xl p-5 border border-primary/20">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-text">
                            {selectedPlatform === 'TikTok' ? 'Script' : 'Caption'}
                          </h3>
                          <button
                            onClick={() => copyToClipboard(
                              aiContent.content.script || aiContent.content.caption,
                              selectedPlatform === 'TikTok' ? 'Script' : 'Caption'
                            )}
                            className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                          >
                            <Copy className="w-3 h-3" />
                            Copy
                          </button>
                        </div>
                        <p className="text-text/80 whitespace-pre-wrap">
                          {aiContent.content.script || aiContent.content.caption}
                        </p>
                      </div>
                    )}

                    {/* CTA Section */}
                    {aiContent.content.cta && (
                      <div className="bg-background rounded-xl p-5 border border-primary/20">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-text">Call-to-Action</h3>
                          <button
                            onClick={() => copyToClipboard(aiContent.content.cta, 'CTA')}
                            className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                          >
                            <Copy className="w-3 h-3" />
                            Copy
                          </button>
                        </div>
                        <p className="text-text/80 whitespace-pre-wrap">{aiContent.content.cta}</p>
                      </div>
                    )}

                    {/* Hashtags Section */}
                    {aiContent.content.hashtags && (
                      <div className="bg-background rounded-xl p-5 border border-primary/20">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-text">Hashtags</h3>
                          <button
                            onClick={() => copyToClipboard(aiContent.content.hashtags, 'Hashtags')}
                            className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                          >
                            <Copy className="w-3 h-3" />
                            Copy
                          </button>
                        </div>
                        <p className="text-text/80">{aiContent.content.hashtags}</p>
                      </div>
                    )}

                    {/* How to Post Instructions */}
                    {aiContent.content.postInstructions && (
                      <div className="bg-gradient-to-r from-orange-500/10 to-yellow-500/10 rounded-xl p-5 border border-orange-500/30">
                        <h3 className="font-semibold text-orange-400 mb-4 flex items-center gap-2">
                          <Zap className="w-5 h-5" />
                          HOW TO POST (For Maximum Virality)
                        </h3>
                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-orange-400 text-xs font-bold">1</span>
                            </div>
                            <div>
                              <p className="text-text/80 font-medium">Best Time to Post</p>
                              <p className="text-text/60 text-sm">{aiContent.content.postInstructions.bestTime}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-orange-400 text-xs font-bold">2</span>
                            </div>
                            <div>
                              <p className="text-text/80 font-medium">Where to Place Link</p>
                              <p className="text-text/60 text-sm">{aiContent.content.postInstructions.linkPlacement}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-orange-400 text-xs font-bold">3</span>
                            </div>
                            <div>
                              <p className="text-text/80 font-medium">Suggested Format</p>
                              <p className="text-text/60 text-sm">{aiContent.content.postInstructions.format}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Viral Score */}
                    <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl p-5 border border-purple-500/30">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-purple-400 flex items-center gap-2">
                          <TrendingUpIcon className="w-5 h-5" />
                          Viral Score
                        </h3>
                        <div className="text-3xl font-bold text-purple-400">
                          {(() => {
                            const hook = aiContent.content.hook || '';
                            const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(hook);
                            const hasNumbers = /\d/.test(hook);
                            const hasCuriosity = /(how|why|what|secret|nobody|don't want)/i.test(hook);
                            const hasUrgency = /(now|today|before|limited|don't miss)/i.test(hook);
                            let score = 60;
                            if (hasEmojis) score += 10;
                            if (hasNumbers) score += 10;
                            if (hasCuriosity) score += 15;
                            if (hasUrgency) score += 5;
                            return Math.min(score, 100);
                          })()}%
                        </div>
                      </div>
                      <div className="w-full bg-background rounded-full h-3 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                          style={{ width: `${(() => {
                            const hook = aiContent.content.hook || '';
                            const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(hook);
                            const hasNumbers = /\d/.test(hook);
                            const hasCuriosity = /(how|why|what|secret|nobody|don't want)/i.test(hook);
                            const hasUrgency = /(now|today|before|limited|don't miss)/i.test(hook);
                            let score = 60;
                            if (hasEmojis) score += 10;
                            if (hasNumbers) score += 10;
                            if (hasCuriosity) score += 15;
                            if (hasUrgency) score += 5;
                            return Math.min(score, 100);
                          })()}%` }}
                        ></div>
                      </div>
                      <p className="text-text/60 text-xs mt-2">Based on hook quality and engagement potential</p>
                    </div>

                    {/* Post Checklist */}
                    <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-xl p-5 border border-blue-500/30">
                      <h3 className="font-semibold text-blue-400 mb-4 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5" />
                        Post Checklist
                      </h3>
                      <div className="space-y-2">
                        <label htmlFor="checklist-copy-content" className="flex items-center gap-3 cursor-pointer group">
                          <input id="checklist-copy-content" name="checklistCopyContent" type="checkbox" className="w-4 h-4 rounded border-blue-500/50 text-blue-500 focus:ring-blue-500" />
                          <span className="text-text/80 group-hover:text-text transition-colors">Copy content to clipboard</span>
                        </label>
                        <label htmlFor="checklist-copy-link" className="flex items-center gap-3 cursor-pointer group">
                          <input id="checklist-copy-link" name="checklistCopyLink" type="checkbox" className="w-4 h-4 rounded border-blue-500/50 text-blue-500 focus:ring-blue-500" />
                          <span className="text-text/80 group-hover:text-text transition-colors">Copy affiliate link</span>
                        </label>
                        <label htmlFor="checklist-record-video" className="flex items-center gap-3 cursor-pointer group">
                          <input id="checklist-record-video" name="checklistRecordVideo" type="checkbox" className="w-4 h-4 rounded border-blue-500/50 text-blue-500 focus:ring-blue-500" />
                          <span className="text-text/80 group-hover:text-text transition-colors">Record video (15-30 seconds)</span>
                        </label>
                        <label htmlFor="checklist-add-audio" className="flex items-center gap-3 cursor-pointer group">
                          <input id="checklist-add-audio" name="checklistAddAudio" type="checkbox" className="w-4 h-4 rounded border-blue-500/50 text-blue-500 focus:ring-blue-500" />
                          <span className="text-text/80 group-hover:text-text transition-colors">Add trending audio/music</span>
                        </label>
                        <label htmlFor="checklist-paste-caption" className="flex items-center gap-3 cursor-pointer group">
                          <input id="checklist-paste-caption" name="checklistPasteCaption" type="checkbox" className="w-4 h-4 rounded border-blue-500/50 text-blue-500 focus:ring-blue-500" />
                          <span className="text-text/80 group-hover:text-text transition-colors">Paste caption and hashtags</span>
                        </label>
                        <label htmlFor="checklist-update-bio" className="flex items-center gap-3 cursor-pointer group">
                          <input id="checklist-update-bio" name="checklistUpdateBio" type="checkbox" className="w-4 h-4 rounded border-blue-500/50 text-blue-500 focus:ring-blue-500" />
                          <span className="text-text/80 group-hover:text-text transition-colors">Update bio link</span>
                        </label>
                        <label htmlFor="checklist-post-time" className="flex items-center gap-3 cursor-pointer group">
                          <input id="checklist-post-time" name="checklistPostTime" type="checkbox" className="w-4 h-4 rounded border-blue-500/50 text-blue-500 focus:ring-blue-500" />
                          <span className="text-text/80 group-hover:text-text transition-colors">Post at optimal time ({aiContent.content.postInstructions?.bestTime || '6-9 PM'})</span>
                        </label>
                      </div>
                    </div>

                    {/* Affiliate Link */}
                    <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-5 border border-green-500/30">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-semibold text-green-400">Your Affiliate Link</h3>
                      </div>
                      <p className="text-green-300 font-mono text-sm break-all mb-4">
                        {window.location.origin}/go/{selectedProduct.id}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyToClipboard(`${window.location.origin}/go/${selectedProduct.id}`, 'Affiliate link')}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-500/20 hover:bg-green-500/30 rounded-lg transition-colors text-sm text-green-400 font-medium"
                        >
                          <Copy className="w-4 h-4" />
                          Copy Link
                        </button>
                        <button
                          onClick={() => handleProductClick(selectedProduct)}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 rounded-lg transition-colors text-sm text-white font-medium"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Visit Product
                        </button>
                      </div>
                    </div>

                    {/* Copy All Content Button */}
                    <button
                      onClick={() => {
                        const fullContent = [
                          aiContent.content.hook,
                          aiContent.content.script || aiContent.content.caption,
                          aiContent.content.cta,
                          aiContent.content.hashtags,
                          `\n\nAffiliate Link: ${window.location.origin}/go/${selectedProduct.id}`
                        ].filter(Boolean).join('\n\n');
                        copyToClipboard(fullContent, 'All content');
                      }}
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      Copy All Content
                    </button>
                  </div>
                )}

                {/* Bulk Content Display */}
                {bulkContent.length > 0 && (
                  <div className="space-y-4">
                    <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
                      <p className="text-green-400 text-sm font-medium">✅ 5 viral posts generated successfully!</p>
                    </div>

                    {bulkContent.map((content, index) => (
                      <div key={index} className="bg-background rounded-xl p-5 border border-primary/20">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-text">Post #{index + 1}</h3>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 bg-purple-500/10 text-purple-400 text-xs rounded-full font-semibold">
                              {(() => {
                                const hook = content.content.hook || '';
                                const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(hook);
                                const hasNumbers = /\d/.test(hook);
                                const hasCuriosity = /(how|why|what|secret|nobody|don't want)/i.test(hook);
                                const hasUrgency = /(now|today|before|limited|don't miss)/i.test(hook);
                                let score = 60;
                                if (hasEmojis) score += 10;
                                if (hasNumbers) score += 10;
                                if (hasCuriosity) score += 15;
                                if (hasUrgency) score += 5;
                                return Math.min(score, 100);
                              })()}% Viral
                            </span>
                            <button
                              onClick={() => {
                                const fullContent = [
                                  content.content.hook,
                                  content.content.script || content.content.caption,
                                  content.content.cta,
                                  content.content.hashtags
                                ].filter(Boolean).join('\n\n');
                                copyToClipboard(fullContent, `Post #${index + 1}`);
                              }}
                              className="px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary flex items-center gap-2"
                            >
                              <Copy className="w-3 h-3" />
                              Copy
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {content.content.hook && (
                            <div className="bg-surface rounded-lg p-3 border border-primary/10">
                              <p className="text-xs text-text/60 mb-1 font-semibold">HOOK</p>
                              <p className="text-text/80 text-sm">{content.content.hook}</p>
                            </div>
                          )}

                          {(content.content.script || content.content.caption) && (
                            <div className="bg-surface rounded-lg p-3 border border-primary/10">
                              <p className="text-xs text-text/60 mb-1 font-semibold">SCRIPT</p>
                              <p className="text-text/80 text-sm whitespace-pre-wrap line-clamp-4">
                                {content.content.script || content.content.caption}
                              </p>
                            </div>
                          )}

                          {content.content.hashtags && (
                            <div className="bg-surface rounded-lg p-3 border border-primary/10">
                              <p className="text-xs text-text/60 mb-1 font-semibold">HASHTAGS</p>
                              <p className="text-text/80 text-sm">{content.content.hashtags}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Bulk Copy All */}
                    <button
                      onClick={() => {
                        const allContent = bulkContent.map((content, index) => {
                          return `POST #${index + 1}\n\n${[
                            content.content.hook,
                            content.content.script || content.content.caption,
                            content.content.cta,
                            content.content.hashtags
                          ].filter(Boolean).join('\n\n')}`;
                        }).join('\n\n---\n\n');
                        copyToClipboard(allContent + `\n\nAffiliate Link: ${window.location.origin}/go/${selectedProduct.id}`, 'All 5 posts');
                      }}
                      className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      Copy All 5 Posts
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
