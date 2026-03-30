"use client";
import Sidebar from "@/components/Sidebar";
import GlobalSearchBar from "@/components/GlobalSearchBar";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSelector from "@/components/LanguageSelector";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Search, Sparkles } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [searchResults, setSearchResults] = useState<any[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);

  console.log('🏠 DASHBOARD LAYOUT - Loading:', loading, '| User:', !!user);

  useEffect(() => {
    console.log('🔍 DASHBOARD LAYOUT - Auth check:', { loading, hasUser: !!user });
    
    // ONLY redirect if loading is complete AND no user
    if (!loading && !user) {
      setIsRedirecting(true);
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading || isRedirecting) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-text text-lg">{t("common.loading")}</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  console.log('✅ DASHBOARD LAYOUT - Rendering dashboard for user:', user.email);

  function handleGlobalSearch(query: string) {
    setSearching(true);
    setSearchError("");
    // Simulate search across mock data (replace with real API later)
    setTimeout(() => {
      // Example: search in mock data from all marketplaces
      // In real app, fetch from API
      const affiliate = [
        { type: "Affiliate", title: "Affiliate product: Smart Watch", id: 1 },
        { type: "Affiliate", title: "Affiliate product: Yoga Mat", id: 2 },
      ];
      const realEstate = [
        { type: "Real Estate", title: "House in Yaoundé", id: 3 },
        { type: "Real Estate", title: "2BR Apartment in Douala", id: 4 },
      ];
      const automobile = [
        { type: "Automobile", title: "Toyota Corolla 2020", id: 5 },
        { type: "Automobile", title: "Honda Civic 2019", id: 6 },
      ];
      const all = [...affiliate, ...realEstate, ...automobile];
      const q = query.toLowerCase();
      const results = all.filter(item => item.title.toLowerCase().includes(q));
      setSearchResults(results);
      setSearching(false);
      if (results.length === 0) setSearchError("No results found.");
    }, 600);
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-purple-900">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <div className="px-6 pt-6 pb-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm sticky top-0 z-20 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex-1 max-w-2xl">
              <GlobalSearchBar onSearch={handleGlobalSearch} />
            </div>
            <div className="flex items-center gap-3">
              <LanguageSelector />
              <ThemeToggle />
            </div>
          </div>
        </div>
        {searchResults ? (
          <div className="flex-1 p-8">
            <div className="flex items-center gap-2 mb-6">
              <Search className="w-5 h-5 text-text/50" />
              <h2 className="text-xl font-bold text-text">{t("common.search_results")}</h2>
            </div>
            {searching ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-text/30 mx-auto mb-4" />
                <div className="text-text/60">{searchError || t("common.no_results")}</div>
              </div>
            ) : (
              <div className="grid gap-4">
                {searchResults.map((item) => (
                  <div key={item.id} className="bg-surface rounded-xl shadow-sm hover:shadow-md transition-shadow p-6 flex items-center gap-4 border border-primary/10">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                      <Search className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-semibold text-primary bg-primary/10 rounded-full px-3 py-1">{item.type}</span>
                      <h3 className="text-lg font-medium text-text mt-2">{item.title}</h3>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button 
              className="mt-8 px-6 py-3 bg-surface border border-primary/20 text-text rounded-lg hover:bg-primary/10 transition-colors font-medium" 
              onClick={() => setSearchResults(null)}
            >
              {t("common.back")}
            </button>
          </div>
        ) : (
          <main className="flex-1 p-8 overflow-y-auto">{children}</main>
        )}
      </div>
    </div>
  );
}
