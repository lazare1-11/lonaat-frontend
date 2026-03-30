"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from "@/layouts/DashboardLayout";
import { ArrowLeft, User, Phone, Mail, Calendar, MapPin, Eye, MousePointer, Star, Car, Home } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";
import VehicleCard from "@/components/VehicleCard";
import PropertyCard from "@/components/PropertyCard";

interface VendorInfo {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
}

interface Automobile {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  type: string;
  rentPrice: number | null;
  images: string[];
  status: string;
  views: number;
  clicks: number;
  featured: boolean;
  createdAt: string;
}

interface Property {
  id: string;
  title: string;
  propertyType: string;
  price: number;
  type: string;
  rentPrice: number | null;
  location: string;
  bedrooms: number | null;
  bathrooms: number | null;
  area: number | null;
  images: string[];
  status: string;
  views: number;
  clicks: number;
  featured: boolean;
  createdAt: string;
}

export default function VendorPage() {
  const params = useParams();
  const router = useRouter();
  const [vendor, setVendor] = useState<VendorInfo | null>(null);
  const [automobiles, setAutomobiles] = useState<Automobile[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'automobiles' | 'properties'>('all');

  useEffect(() => {
    if (params.id) {
      fetchVendorData(params.id as string);
    }
  }, [params.id]);

  const fetchVendorData = async (vendorId: string) => {
    try {
      setLoading(true);
      
      // Fetch both automobiles and properties for this vendor
      const [autoResponse, propResponse] = await Promise.all([
        apiClient(`/automobiles-simple/vendor/${vendorId}`).catch(() => ({ success: false })),
        apiClient(`/properties-simple/vendor/${vendorId}`).catch(() => ({ success: false }))
      ]);

      if (autoResponse.success) {
        setVendor(autoResponse.vendor);
        setAutomobiles(autoResponse.automobiles || []);
      } else if (propResponse.success) {
        setVendor(propResponse.vendor);
        setProperties(propResponse.properties || []);
      } else {
        setError('Vendor not found');
      }
    } catch (err: any) {
      console.error('Error fetching vendor data:', err);
      setError('Failed to load vendor information');
    } finally {
      setLoading(false);
    }
  };

  const handleTrackView = async (id: string, type: 'automobile' | 'property') => {
    try {
      const endpoint = type === 'automobile' ? 'automobiles-simple' : 'properties-simple';
      await apiClient(`/${endpoint}/track-view/${id}`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Failed to track view:', error);
    }
  };

  const handleTrackClick = async (id: string, type: 'automobile' | 'property') => {
    try {
      const endpoint = type === 'automobile' ? 'automobiles-simple' : 'properties-simple';
      await apiClient(`/${endpoint}/track-click/${id}`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Failed to track click:', error);
    }
  };

  const handleViewDetails = (item: any, type: 'automobile' | 'property') => {
    const route = type === 'automobile' ? '/automobile' : '/property';
    router.push(`${route}/${item.id}`);
  };

  const transformAutomobile = (auto: Automobile) => ({
    id: auto.id,
    brand: auto.brand,
    model: `${auto.model} ${auto.year}`,
    imageUrl: auto.images && auto.images.length > 0 ? auto.images[0] : "https://placehold.co/400x300",
    price: auto.type === "rent" ? `${auto.rentPrice?.toLocaleString() || 0} XAF/day` : `${auto.price.toLocaleString()} XAF`,
    salePrice: auto.price,
    rentPrice: auto.rentPrice,
    type: auto.type,
    year: auto.year.toString(),
    location: "Cameroon",
    description: "Vehicle for sale or rent",
    views: auto.views,
    clicks: auto.clicks,
    featured: auto.featured
  });

  const transformProperty = (prop: Property) => ({
    id: prop.id,
    title: prop.title,
    imageUrl: prop.images && prop.images.length > 0 ? prop.images[0] : "https://placehold.co/400x300",
    price: prop.type === "rent" ? `${prop.rentPrice?.toLocaleString() || 0} XAF/month` : `${prop.price.toLocaleString()} XAF`,
    salePrice: prop.price,
    rentPrice: prop.rentPrice,
    type: prop.type,
    location: prop.location,
    category: prop.propertyType,
    description: "Property for sale or rent",
    views: prop.views,
    clicks: prop.clicks,
    featured: prop.featured
  });

  const filteredAutomobiles = automobiles.filter(auto => activeTab === 'all' || activeTab === 'automobiles');
  const filteredProperties = properties.filter(prop => activeTab === 'all' || activeTab === 'properties');

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !vendor) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Vendor Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">Vendor Profile</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Vendor Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{vendor.name || 'Anonymous Vendor'}</h2>
                  <p className="text-gray-600">Verified Seller</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <span className="text-sm">{vendor.email}</span>
                </div>
                {vendor.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-sm">{vendor.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <span className="text-sm">
                    Member since {new Date(vendor.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold mb-3">Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{automobiles.length}</div>
                    <div className="text-xs text-gray-600">Vehicles</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{properties.length}</div>
                    <div className="text-xs text-gray-600">Properties</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {automobiles.reduce((sum, auto) => sum + auto.views, 0) + 
                       properties.reduce((sum, prop) => sum + prop.views, 0)}
                    </div>
                    <div className="text-xs text-gray-600">Total Views</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {automobiles.reduce((sum, auto) => sum + auto.clicks, 0) + 
                       properties.reduce((sum, prop) => sum + prop.clicks, 0)}
                    </div>
                    <div className="text-xs text-gray-600">Total Clicks</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Listings */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-4 py-2 rounded transition-colors ${
                    activeTab === 'all' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All Listings ({automobiles.length + properties.length})
                </button>
                <button
                  onClick={() => setActiveTab('automobiles')}
                  className={`px-4 py-2 rounded transition-colors flex items-center gap-2 ${
                    activeTab === 'automobiles' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Car className="w-4 h-4" />
                  Vehicles ({automobiles.length})
                </button>
                <button
                  onClick={() => setActiveTab('properties')}
                  className={`px-4 py-2 rounded transition-colors flex items-center gap-2 ${
                    activeTab === 'properties' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  Properties ({properties.length})
                </button>
              </div>
            </div>

            {/* Listings Grid */}
            {filteredAutomobiles.length === 0 && filteredProperties.length === 0 ? (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Home className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No Listings Available</h3>
                <p className="text-gray-600">This vendor doesn't have any active listings at the moment.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Automobiles */}
                {filteredAutomobiles.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Car className="w-5 h-5" />
                      Vehicles ({filteredAutomobiles.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {filteredAutomobiles.map((auto) => (
                        <VehicleCard
                          key={auto.id}
                          {...transformAutomobile(auto)}
                          onView={() => handleViewDetails(auto, 'automobile')}
                          onTrackView={(id) => handleTrackView(id, 'automobile')}
                          onTrackClick={(id) => handleTrackClick(id, 'automobile')}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Properties */}
                {filteredProperties.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Home className="w-5 h-5" />
                      Properties ({filteredProperties.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {filteredProperties.map((property) => (
                        <PropertyCard
                          key={property.id}
                          {...transformProperty(property)}
                          onView={() => handleViewDetails(property, 'property')}
                          onTrackView={(id) => handleTrackView(id, 'property')}
                          onTrackClick={(id) => handleTrackClick(id, 'property')}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
