"use client";
import DashboardLayout from "@/layouts/DashboardLayout";

// Backend API routes for automobiles are still active at /api/automobiles
export default function AutomobilePage() {
  return (
    <DashboardLayout>
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center max-w-lg mx-auto">
          <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-text mb-3">Automobile Marketplace</h1>
          <p className="text-lg text-text/60 mb-6">Find and list vehicles. Buy, sell, or trade cars, trucks, and more.</p>
          <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-400 px-6 py-3 rounded-full text-sm font-semibold border border-orange-500/20">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
            </span>
            Coming Soon
          </div>
          <p className="text-text/40 text-sm mt-6">We are building something amazing. Stay tuned!</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
