"use client";

import { useState, useEffect } from 'react';
import DashboardLayout from '@/layouts/DashboardLayout';
import ProductListing from '@/components/ProductListing';
import { Package } from 'lucide-react';

export default function MyProductsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <Package className="w-8 h-8 text-blue-600" />
              My Products
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Browse and manage your affiliate products
            </p>
          </div>
        </div>

        {/* Product Listing Component */}
        <ProductListing />
      </div>
    </DashboardLayout>
  );
}
