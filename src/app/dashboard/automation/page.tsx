"use client";

import { useState, useEffect } from "react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/apiClient";
import DashboardLayout from "@/layouts/DashboardLayout";
import { Calendar, Clock, Play, Pause, Trash2, Plus, RefreshCw, CheckCircle, XCircle, Loader } from "lucide-react";

interface Schedule {
  id: string;
  prompt: string;
  templateType: string;
  frequency: string;
  time: string;
  isActive: boolean;
  lastRun?: string;
  nextRun?: string;
  createdAt: string;
}

interface QueueItem {
  id: string;
  content: string;
  platform: string;
  status: string;
  scheduledAt?: string;
  postedAt?: string;
  createdAt: string;
  error?: string;
}

interface QueueStats {
  pending: number;
  posted: number;
  failed: number;
  total: number;
}

export default function AutomationPage() {
  useAuthGuard();

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [queueStats, setQueueStats] = useState<QueueStats>({ pending: 0, posted: 0, failed: 0, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    prompt: "",
    templateType: "tiktok",
    frequency: "daily",
    time: "09:00"
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadSchedules(),
        loadQueue(),
        loadQueueStats()
      ]);
    } catch (error) {
      console.error("❌ Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSchedules = async () => {
    try {
      const response = await apiClient("/schedule/list", { method: "GET" });
      if (response && response.success) {
        setSchedules(response.schedules);
      }
    } catch (error) {
      console.error("❌ Failed to load schedules:", error);
    }
  };

  const loadQueue = async () => {
    try {
      const response = await apiClient("/queue/list?limit=20", { method: "GET" });
      if (response && response.success) {
        setQueueItems(response.items);
      }
    } catch (error) {
      console.error("❌ Failed to load queue:", error);
    }
  };

  const loadQueueStats = async () => {
    try {
      const response = await apiClient("/queue/stats", { method: "GET" });
      if (response && response.success) {
        setQueueStats(response.stats);
      }
    } catch (error) {
      console.error("❌ Failed to load queue stats:", error);
    }
  };

  const createSchedule = async () => {
    try {
      const response = await apiClient("/schedule/create", {
        method: "POST",
        body: JSON.stringify(formData)
      });

      if (response && response.success) {
        alert("✅ Schedule created successfully!");
        setShowCreateModal(false);
        setFormData({ prompt: "", templateType: "tiktok", frequency: "daily", time: "09:00" });
        loadSchedules();
      }
    } catch (error) {
      console.error("❌ Failed to create schedule:", error);
      alert("Failed to create schedule");
    }
  };

  const toggleSchedule = async (id: string) => {
    try {
      const response = await apiClient(`/schedule/${id}/toggle`, {
        method: "PATCH"
      });

      if (response && response.success) {
        loadSchedules();
      }
    } catch (error) {
      console.error("❌ Failed to toggle schedule:", error);
    }
  };

  const deleteSchedule = async (id: string) => {
    if (!confirm("Delete this schedule?")) return;

    try {
      const response = await apiClient(`/schedule/${id}`, {
        method: "DELETE"
      });

      if (response && response.success) {
        loadSchedules();
      }
    } catch (error) {
      console.error("❌ Failed to delete schedule:", error);
    }
  };

  const simulatePost = async (queueId: string) => {
    try {
      const response = await apiClient("/post/simulate", {
        method: "POST",
        body: JSON.stringify({ queueId })
      });

      if (response && response.success) {
        alert("✅ Content posted successfully (simulated)!");
        loadQueue();
        loadQueueStats();
      }
    } catch (error) {
      console.error("❌ Failed to simulate post:", error);
      alert("Failed to post content");
    }
  };

  const deleteQueueItem = async (id: string) => {
    if (!confirm("Delete this queue item?")) return;

    try {
      const response = await apiClient(`/queue/${id}`, {
        method: "DELETE"
      });

      if (response && response.success) {
        loadQueue();
        loadQueueStats();
      }
    } catch (error) {
      console.error("❌ Failed to delete queue item:", error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text flex items-center gap-3">
              <RefreshCw className="w-8 h-8 text-primary" />
              Content Automation
            </h1>
            <p className="text-text/60 mt-1">Automated content generation and posting</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-lg transition-all flex items-center gap-2 font-semibold shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Create Schedule
          </button>
        </div>

        {/* Queue Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-surface rounded-xl p-5 border border-primary/10">
            <p className="text-text/60 text-sm">Pending</p>
            <p className="text-3xl font-bold text-yellow-500 mt-1">{queueStats.pending}</p>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-primary/10">
            <p className="text-text/60 text-sm">Posted</p>
            <p className="text-3xl font-bold text-green-500 mt-1">{queueStats.posted}</p>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-primary/10">
            <p className="text-text/60 text-sm">Failed</p>
            <p className="text-3xl font-bold text-red-500 mt-1">{queueStats.failed}</p>
          </div>
          <div className="bg-surface rounded-xl p-5 border border-primary/10">
            <p className="text-text/60 text-sm">Total</p>
            <p className="text-3xl font-bold text-text mt-1">{queueStats.total}</p>
          </div>
        </div>

        {/* Schedules Section */}
        <div className="bg-surface rounded-xl p-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-text flex items-center gap-2">
              <Calendar className="w-6 h-6 text-primary" />
              Active Schedules
            </h2>
            <button
              onClick={loadSchedules}
              className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-text/60" />
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <Loader className="w-12 h-12 animate-spin text-primary mx-auto" />
              <p className="text-text/60 mt-4">Loading schedules...</p>
            </div>
          ) : schedules.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-16 h-16 text-text/20 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-text mb-2">No Schedules Yet</h3>
              <p className="text-text/60">Create your first automated schedule to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className={`bg-background rounded-lg p-4 border transition-all ${
                    schedule.isActive ? "border-green-500/30 bg-green-500/5" : "border-primary/10"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          schedule.isActive
                            ? "bg-green-500/20 text-green-400"
                            : "bg-gray-500/20 text-gray-400"
                        }`}>
                          {schedule.isActive ? "Active" : "Paused"}
                        </span>
                        <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-semibold capitalize">
                          {schedule.templateType}
                        </span>
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold capitalize">
                          {schedule.frequency}
                        </span>
                        <span className="text-text/60 text-sm flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {schedule.time}
                        </span>
                      </div>
                      <p className="text-text/80 text-sm mb-2 line-clamp-2">{schedule.prompt}</p>
                      <div className="flex items-center gap-4 text-xs text-text/60">
                        {schedule.lastRun && (
                          <span>Last: {new Date(schedule.lastRun).toLocaleString()}</span>
                        )}
                        {schedule.nextRun && (
                          <span className="text-green-400">Next: {new Date(schedule.nextRun).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleSchedule(schedule.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          schedule.isActive
                            ? "hover:bg-yellow-500/10 text-yellow-500"
                            : "hover:bg-green-500/10 text-green-500"
                        }`}
                        title={schedule.isActive ? "Pause" : "Activate"}
                      >
                        {schedule.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => deleteSchedule(schedule.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
                        title="Delete"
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

        {/* Queue Section */}
        <div className="bg-surface rounded-xl p-6 border border-primary/10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-text flex items-center gap-2">
              <Loader className="w-6 h-6 text-primary" />
              Content Queue
            </h2>
            <button
              onClick={loadQueue}
              className="p-2 hover:bg-primary/10 rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-text/60" />
            </button>
          </div>

          {queueItems.length === 0 ? (
            <div className="text-center py-12">
              <Loader className="w-16 h-16 text-text/20 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-text mb-2">Queue is Empty</h3>
              <p className="text-text/60">Generated content will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {queueItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-background rounded-lg p-4 border border-primary/10"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          item.status === "posted"
                            ? "bg-green-500/20 text-green-400"
                            : item.status === "failed"
                            ? "bg-red-500/20 text-red-400"
                            : "bg-yellow-500/20 text-yellow-400"
                        }`}>
                          {item.status === "posted" && <CheckCircle className="w-3 h-3 inline mr-1" />}
                          {item.status === "failed" && <XCircle className="w-3 h-3 inline mr-1" />}
                          {item.status}
                        </span>
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-semibold capitalize">
                          {item.platform}
                        </span>
                        <span className="text-text/60 text-xs">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-text/80 text-sm line-clamp-3 whitespace-pre-wrap">
                        {item.content.substring(0, 200)}...
                      </p>
                      {item.error && (
                        <p className="text-red-400 text-xs mt-2">Error: {item.error}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {item.status === "pending" && (
                        <button
                          onClick={() => simulatePost(item.id)}
                          className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-sm"
                        >
                          Post Now
                        </button>
                      )}
                      <button
                        onClick={() => deleteQueueItem(item.id)}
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

        {/* Safety Info */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">🛡️ Safety Limits</h3>
          <ul className="space-y-2 text-blue-800 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>Maximum 10 generations per hour per user</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>Auto-generator runs every 5 minutes</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>All generated content is saved to your history</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-500 font-bold">•</span>
              <span>Posting is currently simulated (logs only)</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Create Schedule Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-surface rounded-2xl p-6 max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-text mb-4">Create Schedule</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-text/80 mb-2">
                  Prompt
                </label>
                <textarea
                  value={formData.prompt}
                  onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                  className="w-full px-4 py-2 bg-background border border-primary/30 rounded-lg text-text focus:ring-2 focus:ring-primary outline-none resize-none h-32"
                  placeholder="Enter your content generation prompt..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text/80 mb-2">
                    Template Type
                  </label>
                  <select
                    value={formData.templateType}
                    onChange={(e) => setFormData({ ...formData, templateType: e.target.value })}
                    className="w-full px-4 py-2 bg-background border border-primary/30 rounded-lg text-text focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="tiktok">TikTok</option>
                    <option value="ad">Ad Copy</option>
                    <option value="youtube">YouTube</option>
                    <option value="story">Story</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text/80 mb-2">
                    Frequency
                  </label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    className="w-full px-4 py-2 bg-background border border-primary/30 rounded-lg text-text focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="hourly">Hourly</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text/80 mb-2">
                  Time (HH:MM)
                </label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-4 py-2 bg-background border border-primary/30 rounded-lg text-text focus:ring-2 focus:ring-primary outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={createSchedule}
                disabled={!formData.prompt.trim()}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-lg transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Schedule
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-all font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
