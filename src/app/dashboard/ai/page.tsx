"use client";

import DashboardLayout from "@/layouts/DashboardLayout";
import { useState, FormEvent, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { Sparkles, Copy, Star, Zap, CheckCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface Product {
  id: string | number;
  title?: string;
  name?: string;
  description?: string;
  price?: number;
  commission?: number;
}

interface GeneratedContent {
  hook?: string;
  script?: string;
  caption?: string;
  cta?: string;
  hashtags?: string;
  affiliateLink?: string;
}

interface AIResponse {
  success: boolean;
  content: GeneratedContent;
  data?: GeneratedContent;
  tokensUsed?: number;
  remainingTokens?: number;
  error?: string;
}

export default function AIDashboard() {
  const { user } = useAuth();
  
  // Generate form state
  const [productTitle, setProductTitle] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCommission, setProductCommission] = useState("");
  const [platform, setPlatform] = useState("tiktok");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<AIResponse | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true)

  // Fetch available products
  useEffect(() => {
    async function fetchProducts() {
      try {
        const data = await apiFetch('/api/products');
        
        if (data.success && data.products) {
          setProducts(data.products);
        }
      } catch (err) {
        // Silent fail - products are optional
      } finally {
        setLoadingProducts(false);
      }
    }
    fetchProducts();
  }, []);

  const selectProduct = (product: any) => {
    setProductTitle(product.title || product.name || '');
    setProductDescription(product.description || '');
    setProductPrice(product.price?.toString() || '');
    setProductCommission(product.commission?.toString() || '');
  };

  async function handleGenerate(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setResult(null);
    
    // Validation
    if (!productTitle.trim()) {
      setError("Product title is required");
      return;
    }
    if (!productDescription.trim()) {
      setError("Product description is required");
      return;
    }
    
    setGenerating(true);
    
    try {
      const data: AIResponse = await apiFetch('/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          product: {
            title: productTitle,
            description: productDescription,
            price: parseFloat(productPrice) || 0,
            commission: parseFloat(productCommission) || 0
          },
          platform: platform.toLowerCase()
        })
      });
      
      if (!data.success) {
        throw new Error(data.error || "Generation failed");
      }
      
      // Ensure content is an object, not a string
      if (typeof data.content === 'string') {
        try {
          data.content = JSON.parse(data.content);
        } catch {
          throw new Error("Invalid response format");
        }
      }
      
      setResult(data);
      setSuccess("Content generated successfully!");
    } catch (err: any) {
      setError(
        err?.message || "Failed to generate content. Please try again."
      );
    } finally {
      setGenerating(false);
    }
  }

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSuccess(`${label} copied to clipboard!`);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to copy to clipboard");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-text flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8 text-purple-500" />
            AI Money Engine
          </h1>
          <p className="text-text/60">Generate viral content for any product instantly</p>
        </div>

        {/* Quick Product Selection */}
        {!loadingProducts && products.length > 0 && (
          <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
            <h2 className="text-lg font-semibold text-text mb-4">Quick Select Product</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {products.slice(0, 6).map((product) => (
                <button
                  key={product.id}
                  onClick={() => selectProduct(product)}
                  className="text-left p-3 bg-background rounded-lg border border-primary/20 hover:border-primary/50 hover:bg-primary/5 transition-all"
                >
                  <p className="font-medium text-text text-sm line-clamp-1">
                    {product.title || product.name}
                  </p>
                  <p className="text-xs text-text/60 mt-1">${product.price} • {product.commission}% commission</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Generate Content Form */}
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
          <h2 className="text-lg font-semibold text-text mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Content Generator
          </h2>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ai-product-title" className="block text-sm font-medium text-text mb-2">Product Title *</label>
                <input
                  id="ai-product-title"
                  name="productTitle"
                  type="text"
                  required
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-primary/30 rounded-xl text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  placeholder="e.g. Smart Fitness Watch"
                />
              </div>
              <div>
                <label htmlFor="ai-product-description" className="block text-sm font-medium text-text mb-2">Product Description *</label>
                <input
                  id="ai-product-description"
                  name="productDescription"
                  type="text"
                  required
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-primary/30 rounded-xl text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  placeholder="e.g. Tracks steps, heart rate, sleep"
                />
              </div>
              <div>
                <label htmlFor="ai-product-price" className="block text-sm font-medium text-text mb-2">Price ($)</label>
                <input
                  id="ai-product-price"
                  name="productPrice"
                  type="number"
                  step="0.01"
                  value={productPrice}
                  onChange={(e) => setProductPrice(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-primary/30 rounded-xl text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  placeholder="99.99"
                />
              </div>
              <div>
                <label htmlFor="ai-product-commission" className="block text-sm font-medium text-text mb-2">Commission (%)</label>
                <input
                  id="ai-product-commission"
                  name="productCommission"
                  type="number"
                  step="0.1"
                  value={productCommission}
                  onChange={(e) => setProductCommission(e.target.value)}
                  className="w-full px-4 py-3 bg-background border border-primary/30 rounded-xl text-text focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  placeholder="20"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text mb-3">Platform *</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'tiktok', label: 'TikTok' },
                  { value: 'youtube-shorts', label: 'YouTube Shorts' },
                  { value: 'instagram-reels', label: 'Instagram Reels' }
                ].map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPlatform(p.value)}
                    className={`py-3 px-4 rounded-xl font-medium transition-all ${
                      platform === p.value
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                        : 'bg-background border border-primary/30 text-text hover:border-primary/50'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-semibold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {generating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Viral Content
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              {success}
            </div>
          )}
        </div>

        {/* Generated Result */}
        {result && result.success && result.content && typeof result.content === 'object' && (
          <div className="bg-surface rounded-2xl shadow-lg p-6 border border-primary/10">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <h2 className="text-lg font-semibold text-green-400">Content Generated Successfully!</h2>
            </div>
            
            <div className="space-y-4">
              {/* Hook */}
              {result.content?.hook && (
                <div className="bg-background rounded-xl p-5 border border-primary/20">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text flex items-center gap-2">
                      <Star className="w-4 h-4 text-yellow-500" />
                      Hook (Attention Grabber)
                    </h3>
                    <button
                      onClick={() => copyToClipboard(result.content?.hook || '', 'Hook')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                  <p className="text-text/80 whitespace-pre-wrap">{result.content?.hook}</p>
                </div>
              )}

              {/* Script/Caption */}
              {(result.content?.script || result.content?.caption) && (
                <div className="bg-background rounded-xl p-5 border border-primary/20">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text">
                      {platform === 'tiktok' ? 'Script' : 'Caption'}
                    </h3>
                    <button
                      onClick={() => copyToClipboard(result.content?.script || result.content?.caption || '', platform === 'tiktok' ? 'Script' : 'Caption')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                  <p className="text-text/80 whitespace-pre-wrap">{result.content?.script || result.content?.caption}</p>
                </div>
              )}

              {/* CTA */}
              {result.content?.cta && (
                <div className="bg-background rounded-xl p-5 border border-primary/20">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text">Call-to-Action</h3>
                    <button
                      onClick={() => copyToClipboard(result.content?.cta || '', 'CTA')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                  <p className="text-text/80 whitespace-pre-wrap">{result.content?.cta}</p>
                </div>
              )}

              {/* Hashtags */}
              {result.content?.hashtags && (
                <div className="bg-background rounded-xl p-5 border border-primary/20">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-text">Hashtags</h3>
                    <button
                      onClick={() => copyToClipboard(result.content?.hashtags || '', 'Hashtags')}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                  <p className="text-text/80">{result.content?.hashtags}</p>
                </div>
              )}

              {/* Token Usage Info */}
              {result.tokensUsed !== undefined && (
                <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-xl p-4 border border-blue-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-text/80 text-sm">Tokens Used</p>
                      <p className="text-text font-semibold">{result.tokensUsed}</p>
                    </div>
                    <div>
                      <p className="text-text/80 text-sm">Remaining Tokens</p>
                      <p className="text-text font-semibold">{result.remainingTokens}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Copy All */}
              <button
                onClick={() => {
                  const fullContent = [
                    result.content?.hook,
                    result.content?.script || result.content?.caption,
                    result.content?.cta,
                    result.content?.hashtags
                  ].filter(Boolean).join('\n\n');
                  copyToClipboard(fullContent, 'All content');
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 font-semibold flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy All Content
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
