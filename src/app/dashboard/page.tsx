"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/layouts/DashboardLayout";
import StatsCard from "@/components/StatsCard";
import { StatsCardSkeleton } from "@/components/LoadingSkeleton";
import PaymentsService from "@/services/paymentsService";
import RevenueDashboard from "@/components/RevenueDashboard";
import { 
  DollarSign, 
  MousePointer, 
  ShoppingBag, 
  TrendingUp,
  Activity,
  Users,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Crown,
  Lock
} from "lucide-react";
import { useStats } from "@/hooks/useSWR";
import { useLanguage } from "@/contexts/LanguageContext";

// Dashboard stats type from earnings analytics API
interface DashboardStats {
  summary: {
    totalProducts: number;
    totalClicks: number;
    totalEstimatedEarnings: number;
    averageEarningsPerProduct: number;
    averageClicksPerProduct: number;
  };
  earningsByNetwork: Array<{
    network: string;
    clicks: number;
    estimatedEarnings: number;
    products: Array<any>;
  }>;
  topProducts: Array<{
    productId: string;
    productName: string;
    network: string;
    clicks: number;
    estimatedEarnings: number;
  }>;
  allProducts: Array<any>;
}

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  
  console.log('📊 DASHBOARD PAGE - Loading:', loading, '| User:', !!user);
  console.log('USER:', user);
  
  // Optimized SWR data fetching - now using real API
  const { data: statsData, error: statsError, isLoading: statsLoading } = useStats() as {
    data: DashboardStats | undefined;
    error: any;
    isLoading: boolean;
  };
  
  // Memoize stats data to prevent unnecessary re-renders
  const stats = useMemo(() => {
    console.log('📊 DASHBOARD - Stats data:', { statsData, statsError, statsLoading });
    
    // Show zeros if API fails or no data - NO MOCK DATA
    if (statsError || !statsData) {
      console.log('⚠️ DASHBOARD - No data available, showing empty state (zeros)');
      return {
        earnings: { value: "$0.00", change: "+0%", type: "increase" as const },
        clicks: { value: "0", change: "+0%", type: "increase" as const },
        products: { value: "0", change: "+0", type: "increase" as const },
        conversion: { value: "0%", change: "+0%", type: "increase" as const }
      };
    }
    
    // Map real API data to dashboard format
    console.log('✅ DASHBOARD - Using real earnings analytics data from API');
    return {
      earnings: { 
        value: `$${statsData?.summary?.totalEstimatedEarnings?.toFixed(2) || '0.00'}`, 
        change: "+0%", // TODO: Calculate change over time
        type: "increase" as const 
      },
      clicks: { 
        value: statsData.summary?.totalClicks?.toLocaleString() || '0', 
        change: "+0%", // TODO: Calculate change over time
        type: "increase" as const 
      },
      products: { 
        value: statsData.summary?.totalProducts?.toLocaleString() || '0', 
        change: "+0", 
        type: "increase" as const 
      },
      conversion: { 
        value: `${statsData.summary?.averageClicksPerProduct?.toFixed(1) || '0'} avg clicks`, 
        change: "+0%", 
        type: "increase" as const 
      }
    };
  }, [statsData, statsError, statsLoading]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  async function handleLogout() {
    setLoggingOut(true);
    setError("");
    try {
      await logout();
      router.replace("/login");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Logout failed");
    } finally {
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500 text-lg">{t("common.loading")}</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!user) {
    return null;
  }

  console.log('✅ DASHBOARD PAGE - Rendering dashboard content for user:', user.email);

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-text mb-2">
              {t("dashboard.welcome_back")}, {user.name || user.email}{user.role === 'admin' ? ' (Administrator)' : ''}! 👋
            </h1>
            <p className="text-text/60">
              {t("dashboard.welcome_message")}
            </p>
          </div>
          <div className="flex items-center gap-2 text-text/50">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">{new Date().toLocaleDateString()}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsLoading ? (
            <>
              <StatsCardSkeleton />
              <StatsCardSkeleton />
              <StatsCardSkeleton />
              <StatsCardSkeleton />
            </>
          ) : (
            <>
              <StatsCard
                title={t("dashboard.total_earnings")}
                value={stats.earnings.value}
                change={stats.earnings.change}
                changeType={stats.earnings.type}
                icon={DollarSign}
                iconColor="text-green-400"
                iconBg="bg-green-400/10"
              />
              <StatsCard
                title={t("dashboard.total_clicks")}
                value={stats.clicks.value}
                change={stats.clicks.change}
                changeType={stats.clicks.type}
                icon={MousePointer}
                iconColor="text-blue-400"
                iconBg="bg-blue-400/10"
              />
              <StatsCard
                title={t("dashboard.active_products")}
                value={stats.products.value}
                change={stats.products.change}
                changeType={stats.products.type}
                icon={ShoppingBag}
                iconColor="text-purple-400"
                iconBg="bg-purple-400/10"
              />
              <StatsCard
                title={t("dashboard.conversion_rate")}
                value={stats.conversion.value}
                change={stats.conversion.change}
                changeType={stats.conversion.type}
                icon={TrendingUp}
                iconColor="text-orange-400"
                iconBg="bg-orange-400/10"
              />
            </>
          )}
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI Generator Card */}
          <div className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-2xl shadow-lg p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-purple-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-text">AI Content Generator</h3>
            </div>
            <p className="text-text/60 text-sm mb-4">
              Create viral scripts, ads, and content instantly with AI-powered prompts
            </p>
            <button
              onClick={() => router.push("/dashboard/generate")}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-xl hover:from-purple-600 hover:to-blue-600 transition-all font-medium shadow-md"
            >
              <Activity className="w-5 h-5" />
              Start Generating
            </button>
          </div>

          {/* Quick Actions Card */}
          <div className="bg-surface rounded-2xl shadow-lg p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-primary/10">
            <h2 className="text-xl font-bold text-text mb-6">{t("dashboard.quick_actions")}</h2>
            <div className="space-y-4">
              {/* AI Content Generation - Admin gets full access */}
              {(user.role === 'admin' || PaymentsService.canAccessFeature(user.plan || 'free', 'ai_automation', user.role)) ? (
                <button
                  onClick={() => router.push("/dashboard/generate")}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-colors font-medium"
                >
                  <Activity className="w-5 h-5" />
                  Generate AI Content
                </button>
              ) : (
                <button
                  onClick={() => router.push("/pricing")}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-primary/10 text-primary/50 rounded-xl hover:bg-primary/20 transition-colors font-medium relative overflow-hidden"
                >
                  <Lock className="w-5 h-5" />
                  <span>AI Content Generation</span>
                  <Crown className="w-4 h-4 text-accent absolute right-3" />
                </button>
              )}
              
              <button
                onClick={() => router.push("/dashboard/affiliate")}
                className="w-full flex items-center gap-3 px-4 py-3 bg-secondary/10 text-secondary rounded-xl hover:bg-secondary/20 transition-colors font-medium"
              >
                <ShoppingBag className="w-5 h-5" />
                {t("dashboard.browse_products")}
              </button>
              <button
                onClick={() => router.push("/pricing")}
                className="w-full flex items-center gap-3 px-4 py-3 bg-accent/10 text-accent rounded-xl hover:bg-accent/20 transition-colors font-medium"
              >
                <Crown className="w-5 h-5" />
                {user.plan === 'pro' ? 'Manage Plan' : 'Upgrade to Pro'}
              </button>
            </div>
          </div>

          {/* Recent Activity Card */}
          <div className="bg-surface rounded-2xl shadow-lg p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 border border-primary/10">
            <h2 className="text-xl font-bold text-text mb-6">{t("dashboard.recent_activity")}</h2>
            <div className="space-y-4">
              {/* Empty state - no hardcoded activity */}
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm text-text/50">No recent activity</p>
                <p className="text-xs text-text/40 mt-1">Activity will appear here as you use the platform</p>
              </div>
            </div>
          </div>
        </div>

        {/* Top Products Section */}
        {statsData?.topProducts && statsData.topProducts.length > 0 && (
          <div className="space-y-8">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-bold text-text">Top Performing Products</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {(statsData?.topProducts || []).slice(0, 6).map((product, index) => (
                <div key={product.productId} className="bg-surface rounded-xl p-6 border border-primary/10 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-text mb-1 line-clamp-2">{product.productName}</h3>
                      <p className="text-sm text-text/60">{product.network}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-400">
                        ${product.estimatedEarnings.toFixed(2)}
                      </div>
                      <div className="text-xs text-text/50">Est. Earnings</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <MousePointer className="w-4 h-4 text-blue-400" />
                      <span className="text-text/80">{product.clicks} clicks</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs bg-blue-400/20 text-blue-400 px-2 py-1 rounded-full">
                        #{index + 1}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Admin Revenue Dashboard */}
        {user.role === 'admin' && (
          <div className="space-y-8">
            <div className="flex items-center gap-3 mb-6">
              <Crown className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-bold text-text">Revenue Analytics</h2>
            </div>
            <RevenueDashboard />
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
