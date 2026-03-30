"use client";

import { useState, useEffect } from "react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/apiClient";
import DashboardLayout from "@/layouts/DashboardLayout";
import { Send, CheckCircle, XCircle, Loader, Eye, Copy, Trash2, RefreshCw } from "lucide-react";

interface Content {
  id: string;
  prompt: string;
  result: string;
  type: string;
  createdAt: string;
}

interface Analytics {
  id: string;
  platform: string;
  status: string;
  content: string;
  hashtags: string[];
  publishedAt?: string;
  createdAt: string;
}

export default function PublishPage() {
  useAuthGuard();

  const [contents, setContents] = useState<Content[]>([]);
  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [selectedContents, setSelectedContents] = useState<Set<string>>(new Set());
  const [selectedPlatform, setSelectedPlatform] = useState("tiktok");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [viewContent, setViewContent] = useState<string | null>(null);

  const platforms = [
    { id: "tiktok", name: "TikTok", icon: "🎵", color: "bg-pink-500" },
    { id: "twitter", name: "Twitter/X", icon: "🐦", color: "bg-blue-500" },
    { id: "instagram", name: "Instagram", icon: "📸", color: "bg-purple-500" },
    { id: "youtube", name: "YouTube", icon: "📺", color: "bg-red-500" }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadContents(), loadAnalytics()]);
    } catch (error) {
      console.error("❌ Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadContents = async () => {
    try {
      const response = await apiClient("/content/history?limit=50", { method: "GET" });
      if (response && response.success) {
        setContents(response.contents);
        console.log("✅ Loaded", response.contents.length, "contents");
      }
    } catch (error) {
      console.error("❌ Failed to load contents:", error);
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await apiClient("/publish/analytics?limit=20", { method: "GET" });
      if (response && response.success) {
        setAnalytics(response.analytics);
        console.log("✅ Loaded", response.analytics.length, "analytics");
      }
    } catch (error) {
      console.error("❌ Failed to load analytics:", error);
    }
  };

  const toggleContentSelection = (id: string) => {
    const newSelected = new Set(selectedContents);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedContents(newSelected);
  };

  const selectAll = () => {
    if (selectedContents.size === contents.length) {
      setSelectedContents(new Set());
    } else {
      setSelectedContents(new Set(contents.map(c => c.id)));
    }
  };

  const publishSingle = async (contentId: string) => {
    try {
      setPublishing(true);
      const response = await apiClient("/publish/publish", {
        method: "POST",
        body: JSON.stringify({ contentId, platform: selectedPlatform })
      });

      if (response && response.success) {
        alert(`✅ Published to ${selectedPlatform}!`);
        loadAnalytics();
      }
    } catch (error) {
      console.error("❌ Publish failed:", error);
      alert("Failed to publish content");
    } finally {
      setPublishing(false);
    }
  };

  const publishBulk = async () => {
    if (selectedContents.size === 0) {
      alert("Please select at least one content item");
      return;
    }

    if (!confirm(`Publish ${selectedContents.size} items to ${selectedPlatform}?`)) {
      return;
    }

    try {
      setPublishing(true);
      const response = await apiClient("/publish/bulk-publish", {
        method: "POST",
        body: JSON.stringify({
          contentIds: Array.from(selectedContents),
          platform: selectedPlatform
        })
      });

      if (response && response.success) {
        alert(`✅ Bulk publish complete!\n${response.summary.published} published, ${response.summary.failed} failed`);
        setSelectedContents(new Set());
        loadAnalytics();
      }
    } catch (error) {
      console.error("❌ Bulk publish failed:", error);
      alert("Bulk publish failed");
    } finally {
      setPublishing(false);
    }
  };

  const copyContent = (content: string) => {
    navigator.clipboard.writeText(content);
    alert("✅ Copied to clipboard!");
  };

  const deleteAnalytics = async (id: string) => {
    if (!confirm("Delete this analytics record?")) return;

    try {
      const response = await apiClient(`/publish/analytics/${id}`, { method: "DELETE" });
      if (response && response.success) {
        loadAnalytics();
      }
    } catch (error) {
      console.error("❌ Delete failed:", error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text flex items-center gap-3">
              <Send className="w-8 h-8 text-primary" />
              Content Publisher
            </h1>
            <p className="text-text/60 mt-1">Publish your content to social media platforms</p>
          </div>
          <button
            onClick={loadData}
            className="p-3 hover:bg-primary/10 rounded-lg transition-colors"
          >
            <RefreshCw className="w-5 h-5 text-text/60" />
          </button>
        </div>

        {/* Platform Selection */}
        <div className="bg-surface rounded-xl p-6 border border-primary/10">
          <h2 className="text-xl font-bold text-text mb-4">Select Platform</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {platforms.map((platform) => (
              <button
                key={platform.id}
                onClick={() => setSelectedPlatform(platform.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedPlatform === platform.id
                    ? `${platform.color} text-white border-transparent shadow-lg scale-105`
                    : "bg-background border-primary/20 text-text hover:border-primary/40"
                }`}
              >
                <div className="text-3xl mb-2">{platform.icon}</div>
                <div className="font-semibold">{platform.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedContents.size > 0 && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-blue-600" />
              <span className="text-blue-900 font-semibold">
                {selectedContents.size} item{selectedContents.size > 1 ? 's' : ''} selected
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedContents(new Set())}
                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
              >
                Clear
              </button>
              <button
                onClick={publishBulk}
                disabled={publishing}
                className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-lg transition-all font-semibold disabled:opacity-50 flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Publish to {platforms.find(p => p.id === selectedPlatform)?.name}
              </button>
            </div>
          </div>
        )}

        {/* Content List */}
        <div className="bg-surface rounded-xl p-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-text">Your Content</h2>
            <button
              onClick={selectAll}
              className="px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors text-sm"
            >
              {selectedContents.size === contents.length ? "Deselect All" : "Select All"}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <Loader className="w-12 h-12 animate-spin text-primary mx-auto" />
              <p className="text-text/60 mt-4">Loading content...</p>
            </div>
          ) : contents.length === 0 ? (
            <div className="text-center py-12">
              <Send className="w-16 h-16 text-text/20 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-text mb-2">No Content Yet</h3>
              <p className="text-text/60">Generate some content first to publish!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {contents.map((content) => (
                <div
                  key={content.id}
                  className={`bg-background rounded-lg p-4 border-2 transition-all ${
                    selectedContents.has(content.id)
                      ? "border-primary bg-primary/5"
                      : "border-primary/10 hover:border-primary/30"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <input
                      type="checkbox"
                      checked={selectedContents.has(content.id)}
                      onChange={() => toggleContentSelection(content.id)}
                      className="mt-1 w-5 h-5 rounded border-2 border-primary/30 text-primary focus:ring-2 focus:ring-primary cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-semibold capitalize">
                          {content.type}
                        </span>
                        <span className="text-text/60 text-xs">
                          {new Date(content.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-text/80 text-sm mb-2 line-clamp-2">
                        {content.result.substring(0, 150)}...
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewContent(content.result)}
                          className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded text-xs flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          View Full
                        </button>
                        <button
                          onClick={() => copyContent(content.result)}
                          className="px-3 py-1 bg-gray-500/20 hover:bg-gray-500/30 text-gray-400 rounded text-xs flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          Copy
                        </button>
                        <button
                          onClick={() => publishSingle(content.id)}
                          disabled={publishing}
                          className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded text-xs flex items-center gap-1 disabled:opacity-50"
                        >
                          <Send className="w-3 h-3" />
                          Publish
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Publishing Logs */}
        <div className="bg-surface rounded-xl p-6 border border-primary/10">
          <h2 className="text-xl font-bold text-text mb-4">Publishing History</h2>
          
          {analytics.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-16 h-16 text-text/20 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-text mb-2">No Publishing History</h3>
              <p className="text-text/60">Published content will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {analytics.map((item) => (
                <div
                  key={item.id}
                  className="bg-background rounded-lg p-4 border border-primary/10"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.status === "published"
                            ? "bg-green-500/20 text-green-400"
                            : item.status === "failed"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}>
                          {item.status === "published" && <CheckCircle className="w-3 h-3 inline mr-1" />}
                          {item.status === "failed" && <XCircle className="w-3 h-3 inline mr-1" />}
                          {item.status}
                        </span>
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold capitalize">
                          {item.platform}
                        </span>
                        <span className="text-text/60 text-xs">
                          {item.publishedAt ? new Date(item.publishedAt).toLocaleString() : new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-text/80 text-sm mb-2 line-clamp-2">
                        {item.content.substring(0, 150)}...
                      </p>
                      {item.hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-2">
                          {item.hashtags.slice(0, 5).map((tag, idx) => (
                            <span key={idx} className="text-xs text-primary">
                              {tag}
                            </span>
                          ))}
                          {item.hashtags.length > 5 && (
                            <span className="text-xs text-text/60">
                              +{item.hashtags.length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setViewContent(item.content)}
                        className="p-2 hover:bg-blue-500/10 rounded-lg transition-colors text-blue-500"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => copyContent(item.content)}
                        className="p-2 hover:bg-gray-500/10 rounded-lg transition-colors text-gray-500"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteAnalytics(item.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* View Content Modal */}
      {viewContent && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setViewContent(null)}
        >
          <div
            className="bg-surface rounded-2xl p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-text">Full Content</h2>
              <button
                onClick={() => copyContent(viewContent)}
                className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                Copy
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-sm text-text/80 bg-background p-4 rounded-lg">
              {viewContent}
            </pre>
            <button
              onClick={() => setViewContent(null)}
              className="mt-4 w-full px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
