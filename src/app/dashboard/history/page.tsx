"use client";

import DashboardLayout from "@/layouts/DashboardLayout";
import { useState, useEffect } from "react";
import { Clock, Copy, Trash2, Filter, Download, Eye, FileText } from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/apiClient";

interface Content {
  id: string;
  userId: string;
  prompt: string;
  result: string;
  type: string;
  createdAt: string;
}

export default function HistoryPage() {
  useAuthGuard();
  
  const [contents, setContents] = useState<Content[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    loadHistory();
  }, [filter]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      console.log('📚 Loading content history...');
      const params = filter !== 'all' ? `?type=${filter}` : '';
      const response = await apiClient(`/content/history${params}`, {
        method: 'GET'
      });

      if (response && response.success) {
        setContents(response.contents);
        setTotal(response.total);
        console.log('✅ Loaded', response.contents.length, 'contents');
      }
    } catch (error) {
      console.error('❌ Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this content?')) return;
    
    try {
      console.log('🗑️ Deleting content:', id);
      const response = await apiClient(`/content/${id}`, {
        method: 'DELETE'
      });

      if (response && response.success) {
        setContents(contents.filter(item => item.id !== id));
        setTotal(total - 1);
        console.log('✅ Content deleted');
      }
    } catch (error) {
      console.error('❌ Failed to delete:', error);
      alert('Failed to delete content');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('✅ Copied to clipboard!');
    } catch (error) {
      console.error('❌ Copy failed:', error);
      alert('Failed to copy');
    }
  };

  const exportAsText = () => {
    const text = contents.map(c => `
=== ${c.type.toUpperCase()} - ${new Date(c.createdAt).toLocaleDateString()} ===

PROMPT:
${c.prompt}

RESULT:
${c.result}

`).join('\n---\n');
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-history-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAsJSON = () => {
    const json = JSON.stringify(contents, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyAll = async () => {
    const text = contents.map(c => c.result).join('\n\n---\n\n');
    await copyToClipboard(text);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text flex items-center gap-3">
              <Clock className="w-8 h-8 text-primary" />
              Content History
            </h1>
            <p className="text-text/60 mt-1">All your generated AI content</p>
          </div>
          <div className="flex items-center gap-3">
            {contents.length > 0 && (
              <>
                <button
                  onClick={copyAll}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" />
                  Copy All
                </button>
                <button
                  onClick={exportAsText}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  .txt
                </button>
                <button
                  onClick={exportAsJSON}
                  className="px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  .json
                </button>
              </>
            )}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-text/60" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2 bg-surface border border-primary/30 rounded-lg text-text focus:ring-2 focus:ring-primary outline-none"
              >
                <option value="all">All Types</option>
                <option value="tiktok">TikTok</option>
                <option value="ad">Ad Copy</option>
                <option value="youtube">YouTube</option>
                <option value="story">Story</option>
              </select>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface rounded-xl p-5 border border-primary/10">
            <p className="text-text/60 text-sm">Total Generated</p>
            <p className="text-3xl font-bold text-text mt-1">{total}</p>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-primary/10">
            <p className="text-text/60 text-sm">This Week</p>
            <p className="text-3xl font-bold text-text mt-1">
              {contents.filter(item => {
                const itemDate = new Date(item.createdAt);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return itemDate >= weekAgo;
              }).length}
            </p>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-primary/10">
            <p className="text-text/60 text-sm">Filtered Results</p>
            <p className="text-3xl font-bold text-text mt-1">{contents.length}</p>
          </div>
        </div>

        {/* History List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-text/60 mt-4">Loading history...</p>
          </div>
        ) : contents.length === 0 ? (
          <div className="bg-surface rounded-xl p-12 border border-primary/10 text-center">
            <Clock className="w-16 h-16 text-text/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-text mb-2">No Content Yet</h3>
            <p className="text-text/60">Start generating AI content to see your history here!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {contents.map((item) => (
              <div key={item.id} className="bg-surface rounded-xl p-6 border border-primary/10 hover:border-primary/30 transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-3 py-1 bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-400 text-xs rounded-full capitalize font-semibold border border-purple-500/30">
                        {item.type}
                      </span>
                      <p className="text-text/60 text-sm">
                        {new Date(item.createdAt).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-text/60 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {/* Prompt */}
                  <div className="bg-background rounded-lg p-3 border border-primary/10">
                    <p className="text-xs text-text/60 mb-1 font-semibold">PROMPT</p>
                    <p className="text-text/80 text-sm line-clamp-2">{item.prompt}</p>
                  </div>

                  {/* Result Preview */}
                  <div className="bg-background rounded-lg p-3 border border-primary/10">
                    <p className="text-xs text-text/60 mb-1 font-semibold">RESULT (Preview)</p>
                    <p className="text-text/80 text-sm whitespace-pre-wrap line-clamp-4">{item.result.substring(0, 200)}...</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setSelectedContent(item)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg transition-colors text-sm text-blue-400"
                  >
                    <Eye className="w-3 h-3" />
                    View Full
                  </button>
                  <button
                    onClick={() => copyToClipboard(item.result)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors text-sm text-primary"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* View Full Content Modal */}
        {selectedContent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedContent(null)}>
            <div className="bg-surface rounded-2xl p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-text">Full Content</h2>
                <button
                  onClick={() => setSelectedContent(null)}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-text/60 hover:text-red-500"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-text/60 mb-2 font-semibold">TYPE</p>
                  <span className="px-3 py-1 bg-purple-500/20 text-purple-400 text-sm rounded-full capitalize">
                    {selectedContent.type}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-text/60 mb-2 font-semibold">PROMPT</p>
                  <p className="text-text/80 text-sm bg-background rounded-lg p-4 border border-primary/10">{selectedContent.prompt}</p>
                </div>
                <div>
                  <p className="text-xs text-text/60 mb-2 font-semibold">RESULT</p>
                  <pre className="text-text/80 text-sm bg-background rounded-lg p-4 border border-primary/10 whitespace-pre-wrap">{selectedContent.result}</pre>
                </div>
                <button
                  onClick={() => copyToClipboard(selectedContent.result)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary hover:bg-primary/90 text-white rounded-lg transition-colors font-medium"
                >
                  <Copy className="w-4 h-4" />
                  Copy Full Content
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
