"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number | null;
};

type ProductsApiResponse =
  | Product[]
  | {
      products: Product[];
    };

export default function MarketplacePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        if (!baseUrl) {
          setError("NEXT_PUBLIC_API_URL is not set");
          setProducts([]);
          return;
        }

        const res = await fetch(`${baseUrl}/products`, {
          signal: controller.signal,
          headers: {
            Accept: "application/json",
          },
        });

        if (!res.ok) {
          setError(`Failed to load products (${res.status})`);
          setProducts([]);
          return;
        }

        const data: ProductsApiResponse = await res.json();
        const list = Array.isArray(data) ? data : data.products;
        setProducts(Array.isArray(list) ? list : []);
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        const message = e instanceof Error ? e.message : String(e);
        setError(message);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Marketplace</h1>

        {loading && (
          <div className="p-6 bg-white rounded-lg shadow">
            <div className="animate-pulse text-gray-600">Loading products...</div>
          </div>
        )}

        {!loading && error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="p-6 bg-white rounded-lg shadow text-gray-700">
            No products found.
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((p) => (
              <div key={p.id} className="p-4 bg-white rounded-lg shadow">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-semibold text-lg">{p.name}</h2>
                  <div className="text-sm font-medium text-blue-700 whitespace-nowrap">
                    {p.price === null ? "N/A" : p.price.toLocaleString()}
                  </div>
                </div>
                <p className="mt-2 text-sm text-gray-600">{p.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
