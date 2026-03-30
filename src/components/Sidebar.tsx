"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Building, 
  Car, 
  Sparkles, 
  CreditCard, 
  MessageSquare, 
  User, 
  LogOut,
  Home,
  BarChart3,
  RefreshCw,
  Send,
  Wallet
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { 
      section: "Main",
      items: [
        { label: t("navigation.dashboard"), href: "/dashboard", icon: LayoutDashboard },
      ]
    },
    {
      section: "Marketplace",
      items: [
        { label: "Affiliate Products", href: "/dashboard/affiliate", icon: ShoppingBag },
        { label: "My Products", href: "/dashboard/my-products", icon: ShoppingBag },
        { label: t("navigation.real_estate_marketplace"), href: "/dashboard/real-estate", icon: Building },
        { label: t("navigation.automobile_marketplace"), href: "/dashboard/automobile", icon: Car },
      ]
    },
    {
      section: "Tools",
      items: [
        { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
        { label: "AI Generator", href: "/dashboard/generate", icon: Sparkles },
        { label: "AI Tools", href: "/dashboard/ai-tools", icon: Sparkles },
        { label: "Automation", href: "/dashboard/automation", icon: RefreshCw },
        { label: "Publish", href: "/dashboard/publish", icon: Send },
        { label: t("navigation.ai_automation"), href: "/dashboard/ai", icon: Sparkles },
        { label: t("navigation.payments"), href: "/dashboard/payments", icon: CreditCard },
        { label: t("navigation.messages"), href: "/dashboard/messages", icon: MessageSquare },
      ]
    },
    {
      section: "Finance",
      items: [
        { label: "Finance Center", href: "/dashboard/finance", icon: Wallet },
        { label: "Payments", href: "/dashboard/finance/payments", icon: CreditCard },
      ]
    },
    ...(user?.role === 'admin' ? [{
      section: "Admin",
      items: [
        { label: "Admin Panel", href: "/admin", icon: User },
      ]
    }] : []),
    {
      section: "Settings",
      items: [
        { label: t("navigation.account"), href: "/dashboard/account", icon: User },
      ]
    }
  ];

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <aside className="h-screen w-64 bg-surface border-r border-primary/20 flex flex-col py-6 px-4 shadow-lg sticky top-0">
      <div className="mb-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
          <Home className="w-6 h-6 text-white" />
        </div>
        <div className="text-2xl font-bold text-primary">Lonaat</div>
      </div>
      
      <nav className="flex-1 flex flex-col gap-6 overflow-y-auto">
        {navItems.map((section, sectionIdx) => (
          <div key={sectionIdx}>
            <div className="px-4 mb-2">
              <h3 className="text-xs font-semibold text-text/40 uppercase tracking-wider">
                {section.section}
              </h3>
            </div>
            <div className="flex flex-col gap-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-primary/20 text-primary border border-primary/30 shadow-md"
                        : "text-text/70 hover:bg-primary/10 hover:text-text hover:translate-x-1"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-text/50"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {user && (
        <div className="border-t border-primary/20 pt-4 mt-4">
          <div className="px-4 mb-3">
            <p className="text-sm font-semibold text-text truncate">
              {user.name || user.email}{user.role === 'admin' ? ' (Administrator)' : ''}
            </p>
            <p className="text-xs text-text/50 truncate">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-left text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all duration-200 font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </aside>
  );
}
