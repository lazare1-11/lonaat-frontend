"use client";

import DashboardLayout from "@/layouts/DashboardLayout";
import { useState, useEffect } from "react";
import { Clock, FileText, Calendar, Tag, Eye, Trash2, Search, Filter } from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/apiClient";

interface GeneratedContent {
  id: string;
  userId: string;
  prompt: string;
  result: string;
  type: string;
  createdAt: string;
}

export default function ContentHistoryPage() {
  useAuthGuard();
  
  const [contents, setContents] = useState<GeneratedContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [selectedContent, setSelectedContent] = useState<GeneratedContent | null>(null);

  useEffect(() => {
    loadContent();
  }, [platformFilter]);

  const loadContent = async () => {
    setLoading(true);
    try {
      console.log("Loading content history...");
      const params = platformFilter !== 'all' ? `?type=${platformFilter}` : '';
      const response = await apiClient(`/content/history${params}`, {
        method: 'GET'
      });

      console.log("AI RESPONSE:", response);

      if (response && response.success) {
        setContents(response.contents || []);
        console.log(`✅ Loaded ${response.contents?.length || 0} content items`);
      }
    } catch (error) {
      console.error('❌ Failed to load content history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content?')) return;
    
    try {
      const response = await apiClient('/content/delete', {
        method: 'POST',
        body: JSON.stringify({ id })
      });

      if (response && response.success) {
        loadContent();
      }
    } catch (error) {
      console.error('❌ Failed to delete content:', error);
    }
  };

  const filteredContents = contents.filter(content => {
    const matchesSearch = searchTerm === '' || 
      content.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      content.result.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const getPlatformIcon = (platform: string) => {
    const icons: { [key: string]: string } = {
      'tiktok': '🎵',
      'youtube': '📺',
      'instagram': '📷',
      'twitter': '🐦',
      'story': '📖',
      'ad': '📢'
    };
    return icons[platform] || '📝';
  };

  const parseContent = (result: string) => {
    try {
      return JSON.parse(result);
    } catch {
      return { content: result };
    }
  };

  const getProductName = (content: GeneratedContent) => {
    const parsed = parseContent(content.result);
    if (parsed.productId) {
      return `Product ID: ${parsed.productId}`;
    }
    if (parsed.productInfo?.title) {
      return parsed.productInfo.title;
    }
    return 'General Content';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading content history...</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Content History</h1>
            <p className="text-gray-600">View all your generated AI content</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'tiktok', 'youtube', 'instagram', 'twitter', 'story', 'ad'].map((platform) => (
                <button
                  key={platform}
                  onClick={() => setPlatformFilter(platform)}
                  className={`px-3 py-2 rounded-lg text-sm flex items-center gap-1 ${
                    platformFilter === platform
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{platform === 'all' ? '📋' : getPlatformIcon(platform)}</span>
                  {platform === 'all' ? 'All' : platform}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content List */}
        <div className="bg-white rounded-lg shadow">
          {filteredContents.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                ⚠ No generated content found
              </h3>
              <p className="text-gray-600">
                {searchTerm || platformFilter !== 'all' 
                  ? 'No content matches your filters' 
                  : 'Start generating content to see it here'
                }
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredContents.map((content) => {
                const parsedContent = parseContent(content.result);
                return (
                  <div key={content.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg">{getPlatformIcon(content.type)}</span>
                          <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded capitalize">
                            {content.type}
                          </span>
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded">
                            {getProductName(content)}
                          </span>
                          <span className="text-sm text-gray-500">
                            {new Date(content.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <div className="mb-2">
                          <p className="text-sm text-gray-600 line-clamp-2">{content.prompt}</p>
                        </div>

                        <div className="text-sm text-gray-800">
                          {parsedContent.script && (
                            <p className="line-clamp-2 mb-1">
                              <strong>Script:</strong> {parsedContent.script}
                            </p>
                          )}
                          {parsedContent.hook && (
                            <p className="line-clamp-2 mb-1">
                              <strong>Hook:</strong> {parsedContent.hook}
                            </p>
                          )}
                          {parsedContent.caption && (
                            <p className="line-clamp-2 mb-1">
                              <strong>Caption:</strong> {parsedContent.caption}
                            </p>
                          )}
                          {parsedContent.hashtags && (
                            <p className="text-xs text-blue-600">
                              {parsedContent.hashtags}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => setSelectedContent(content)}
                          className="text-blue-600 hover:text-blue-900"
                          title="View full content"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(content.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete content"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Content Detail Modal */}
        {selectedContent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Content Details</h2>
                <button
                  onClick={() => setSelectedContent(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Platform</h3>
                  <div className="flex items-center gap-2">
                    <span>{getPlatformIcon(selectedContent.type)}</span>
                    <span className="capitalize">{selectedContent.type}</span>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Generated</h3>
                  <p className="text-sm">{new Date(selectedContent.createdAt).toLocaleString()}</p>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Prompt</h3>
                  <div className="bg-gray-50 p-3 rounded-lg text-sm">
                    {selectedContent.prompt}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-1">Generated Content</h3>
                  <div className="bg-gray-50 p-3 rounded-lg text-sm whitespace-pre-wrap">
                    {JSON.stringify(parseContent(selectedContent.result), null, 2)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
