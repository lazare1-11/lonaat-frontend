"use client";
import DashboardLayout from "@/layouts/DashboardLayout";

// Backend API routes for properties are still active at /api/properties
export default function RealEstatePage() {
  return (
    <DashboardLayout>
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center max-w-lg mx-auto">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-text mb-3">Real Estate Marketplace</h1>
          <p className="text-lg text-text/60 mb-6">Browse and list properties from around the world. Buy, sell, or rent with confidence.</p>
          <div className="inline-flex items-center gap-2 bg-blue-500/10 text-blue-400 px-6 py-3 rounded-full text-sm font-semibold border border-blue-500/20">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
            </span>
            Coming Soon
          </div>
          <p className="text-text/40 text-sm mt-6">We are building something amazing. Stay tuned!</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
