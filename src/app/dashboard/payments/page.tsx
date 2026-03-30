"use client";
import DashboardLayout from "@/layouts/DashboardLayout";
import SubscriptionPanel from "@/components/SubscriptionPanel";
import PaymentCard from "@/components/PaymentCard";
import CoinbasePaymentUI from "@/components/CoinbasePaymentUI";
import { useState, useEffect, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { checkBackendHealth } from "@/lib/healthCheck";

interface Payment {
  id: number;
  amount: number;
  status: string;
  createdAt: string;
  transactionId?: string;
  provider?: string;
}

interface Subscription {
  plan: string;
  status: string;
  renewal?: string;
  started_at?: string;
  ends_at?: string;
}

export default function PaymentsDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  
  // Prevent double API calls
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadPaymentData();
  }, []);

  const loadPaymentData = async () => {
    setLoading(true);
    setError("");
    
    try {
      console.log('🔍 PAYMENTS PAGE - Checking backend health...');
      const isHealthy = await checkBackendHealth();
      
      if (!isHealthy) {
        throw new Error('Backend is not available. Please ensure the server is running on port 4000.');
      }
      
      console.log('💳 PAYMENTS PAGE - Fetching real data from APIs...');
      
      // Fetch payment history
      try {
        const historyData = await apiFetch('/api/payments/history');
        
        if (!historyData || historyData.error || historyData.success === false) {
          console.log('ℹ️ PAYMENTS PAGE - Payment history returned error, showing empty');
          setPayments([]);
        } else {
          console.log('✅ PAYMENTS PAGE - History data received:', historyData);
          
          if (historyData.payments) {
            setPayments(historyData.payments);
          } else if (Array.isArray(historyData)) {
            setPayments(historyData);
          }
        }
      } catch (historyError) {
        console.log('ℹ️ PAYMENTS PAGE - Payment history not available, showing empty');
        setPayments([]);
      }
      
      // Fetch subscription info
      try {
        const subData = await apiFetch('/api/payments/subscription');
        
        if (!subData || subData.error || subData.success === false) {
          console.log('ℹ️ PAYMENTS PAGE - Subscription returned error, showing empty');
          setSubscription(null);
        } else {
          console.log('✅ PAYMENTS PAGE - Subscription data received:', subData);
          
          if (subData.subscription) {
            setSubscription(subData.subscription);
          } else if (subData.plan) {
            setSubscription(subData);
          }
        }
      } catch (subError) {
        console.log('ℹ️ PAYMENTS PAGE - Subscription not available, showing empty');
        setSubscription(null);
      }
      
      // Only log success if we got here without errors
      console.log('✅ PAYMENTS PAGE - All data loaded successfully');
      
    } catch (err: any) {
      console.error('❌ PAYMENTS PAGE - Load error:', err);
      setError(err.message || 'Failed to load payment data');
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <DashboardLayout>
        <h1 className="text-2xl font-bold mb-6">Payments</h1>
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <h1 className="text-2xl font-bold mb-6">Payments</h1>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-6">Payments</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {subscription && <SubscriptionPanel {...subscription} />}
        <CoinbasePaymentUI />
      </div>
      <h2 className="text-xl font-semibold mb-4">Payment History</h2>
      {payments.length === 0 ? (
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">No transactions yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Your payment history will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {(payments || []).map((p, i) => (
            <PaymentCard 
              key={p.id || i} 
              date={new Date(p.createdAt).toLocaleDateString()}
              amount={`$${p.amount.toFixed(2)}`}
              status={p.status}
              invoice={p.transactionId || `#${p.id}`}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
