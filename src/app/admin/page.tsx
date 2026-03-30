"use client";
import { useState, useEffect, useRef } from 'react';
import { apiFetch } from '@/lib/api';
import { checkBackendHealth } from '@/lib/healthCheck';
import AdminLayout from "@/layouts/AdminLayout";
import AdminPanelCard from "@/components/AdminPanelCard";
import AdminTable from "@/components/AdminTable";
import AdminSectionTabs from "@/components/AdminSectionTabs";
import LoadingState from "@/components/LoadingState";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";

const sections = [
  { key: "users", label: "Users" },
  { key: "listings", label: "Listings" },
  { key: "payments", label: "Payments" },
  { key: "ai", label: "AI Automations" },
  { key: "analytics", label: "Analytics" },
  { key: "config", label: "Config" },
];

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
}

interface Payment {
  id: number;
  amount: number;
  status: string;
  createdAt: string;
  userId: number;
}

interface Listing {
  id: number;
  title: string;
  type: string;
  status: string;
}

interface Analytics {
  total_users: number;
  active_users: number;
  total_products: number;
  active_campaigns: number;
  total_volume: number;
  pending_withdrawals: number;
  total_commissions: number;
}

export default function AdminDashboard() {
  const [active, setActive] = useState("users");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Real data state
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [aiAutomations, setAiAutomations] = useState<any[]>([]);
  
  // Prevent double API calls
  const hasLoadedRef = useRef(false);

  // Fetch admin data from real APIs
  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    
    try {
      console.log('🔍 ADMIN PANEL - Checking backend health...');
      const isHealthy = await checkBackendHealth();
      
      if (!isHealthy) {
        throw new Error('Backend is not available. Please ensure the server is running on port 4000.');
      }
      
      console.log('📊 ADMIN PANEL - Fetching real data from APIs...');
      
      // Fetch dashboard stats and users
      const dashboardData = await apiFetch('/admin/dashboard');
      
      // Check for errors before processing
      if (!dashboardData || dashboardData.error || dashboardData.success === false) {
        console.error('❌ ADMIN PANEL - Dashboard API error:', dashboardData);
        throw new Error(dashboardData?.error || 'Failed to load dashboard data');
      }
      
      console.log('✅ ADMIN PANEL - Dashboard data received:', dashboardData);
      
      // Set analytics from dashboard stats
      if (dashboardData.stats) {
        setAnalytics(dashboardData.stats);
      }
      
      // Set users from dashboard
      if (dashboardData.recent_users) {
        setUsers(dashboardData.recent_users.map((u: any) => ({
          id: u.id,
          name: u.name || u.email,
          email: u.email,
          role: u.role,
          isActive: u.is_active !== false
        })));
      }
      
      // Fetch all users for users tab
      try {
        const allUsersData = await apiFetch('/admin/users');
        if (!allUsersData || allUsersData.error || allUsersData.success === false) {
          console.log('ℹ️ ADMIN PANEL - Users endpoint returned error, using dashboard users');
        } else if (allUsersData.users) {
          setUsers(allUsersData.users.map((u: any) => ({
            id: u.id,
            name: u.name || u.email,
            email: u.email,
            role: u.role,
            isActive: u.is_active !== false
          })));
        }
      } catch (userError) {
        console.log('ℹ️ ADMIN PANEL - Using dashboard users (full user list not available)');
      }
      
      // Fetch payments
      try {
        const paymentsData = await apiFetch('/admin/payments');
        if (!paymentsData || paymentsData.error || paymentsData.success === false) {
          console.log('ℹ️ ADMIN PANEL - Payments endpoint returned error, showing empty');
          setPayments([]);
        } else if (paymentsData.payments) {
          setPayments(paymentsData.payments);
        }
      } catch (paymentError) {
        console.log('ℹ️ ADMIN PANEL - Payments endpoint not available, showing empty');
        setPayments([]);
      }
      
      // Fetch listings
      try {
        const listingsData = await apiFetch('/admin/listings');
        if (!listingsData || listingsData.error || listingsData.success === false) {
          console.log('ℹ️ ADMIN PANEL - Listings endpoint returned error, showing empty');
          setListings([]);
        } else if (listingsData.listings) {
          setListings(listingsData.listings);
        }
      } catch (listingError) {
        console.log('ℹ️ ADMIN PANEL - Listings endpoint not available, showing empty');
        setListings([]);
      }
      
      // Only log success if we got here without errors
      console.log('✅ ADMIN PANEL - All data loaded successfully');
      
    } catch (err: any) {
      console.error('❌ ADMIN PANEL - Load error:', err);
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-6">Admin Panel</h1>
      {loading ? (
        <LoadingState message="Loading admin data..." />
      ) : error ? (
        <ErrorState message={error} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <AdminPanelCard title="Users" value={analytics?.total_users || 0} description="Total users" />
            <AdminPanelCard title="Products" value={analytics?.total_products || 0} description="Total products" />
            <AdminPanelCard title="Commissions" value={`$${(analytics?.total_commissions || 0).toFixed(2)}`} description="Total commissions" />
            <AdminPanelCard title="Withdrawals" value={analytics?.pending_withdrawals || 0} description="Pending withdrawals" />
          </div>
          <AdminSectionTabs sections={sections} active={active} onSelect={setActive} />
          {active === "users" && (
            users.length === 0 ? <EmptyState message="No users found." /> : <AdminTable columns={["Name", "Email", "Role", "Status"]} data={users.map(u => ({
              Name: u.name,
              Email: u.email,
              Role: u.role,
              Status: u.isActive ? "Active" : "Inactive"
            }))} />
          )}
          {active === "listings" && (
            listings.length === 0 ? <EmptyState message="No listings found." /> : <AdminTable columns={["Title", "Type", "Status"]} data={listings.map(l => ({
              Title: l.title,
              Type: l.type,
              Status: l.status
            }))} />
          )}
          {active === "payments" && (
            payments.length === 0 ? <EmptyState message="No payments found." /> : <AdminTable columns={["Date", "Amount", "Status"]} data={payments.map(p => ({
              Date: new Date(p.createdAt).toLocaleDateString(),
              Amount: `$${p.amount.toFixed(2)}`,
              Status: p.status
            }))} />
          )}
          {active === "ai" && (
            aiAutomations.length === 0 ? <EmptyState message="No AI automations found." /> : <AdminTable columns={["Name", "Status", "Runs"]} data={aiAutomations} />
          )}
          {active === "analytics" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {!analytics ? <EmptyState message="No analytics data." /> : (
                <>
                  <AdminPanelCard title="Active Users" value={analytics.active_users.toLocaleString()} description="Currently active" />
                  <AdminPanelCard title="Total Volume" value={`$${analytics.total_volume.toFixed(2)}`} description="Transaction volume" />
                  <AdminPanelCard title="Active Campaigns" value={analytics.active_campaigns.toLocaleString()} description="Running campaigns" />
                </>
              )}
            </div>
          )}
          {active === "config" && (
            <div className="bg-white shadow rounded p-6">Platform configuration and settings go here.</div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
