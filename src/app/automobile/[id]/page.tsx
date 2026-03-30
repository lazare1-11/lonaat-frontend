"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from "@/layouts/DashboardLayout";
import { ArrowLeft, Phone, MessageCircle, Mail, User, Calendar, MapPin, Eye, MousePointer, Star } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface AutomobileDetail {
  id: string;
  title: string;
  description: string | null;
  brand: string;
  model: string;
  year: number;
  price: number;
  type: string;
  rentPrice: number | null;
  mileage: number | null;
  fuelType: string | null;
  transmission: string | null;
  condition: string | null;
  images: string[];
  status: string;
  views: number;
  clicks: number;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
  };
}

export default function AutomobileDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [automobile, setAutomobile] = useState<AutomobileDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (params.id) {
      fetchAutomobileDetail(params.id as string);
    }
  }, [params.id]);

  const fetchAutomobileDetail = async (id: string) => {
    try {
      setLoading(true);
      const response = await apiClient(`/automobiles-simple/${id}`);
      
      if (response.success) {
        setAutomobile(response.automobile);
        // Track view
        await apiClient(`/automobiles-simple/track-view/${id}`, {
          method: 'POST'
        });
      } else {
        setError('Automobile not found');
      }
    } catch (err: any) {
      console.error('Error fetching automobile detail:', err);
      setError('Failed to load automobile details');
    } finally {
      setLoading(false);
    }
  };

  const handleContactClick = async (type: 'phone' | 'whatsapp' | 'email') => {
    if (!automobile) return;

    // Track click
    await apiClient(`/automobiles-simple/track-click/${automobile.id}`, {
      method: 'POST'
    });

    const owner = automobile.user;
    const listingTitle = `${automobile.brand} ${automobile.model} ${automobile.year}`;

    switch (type) {
      case 'phone':
        if (owner.phone) {
          window.location.href = `tel:${owner.phone}`;
        }
        break;
      case 'whatsapp':
        if (owner.phone) {
          const message = `Hi! I'm interested in your ${listingTitle}. Is it still available?`;
          window.open(`https://wa.me/${owner.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
        }
        break;
      case 'email':
        window.location.href = `mailto:${owner.email}?subject=Inquiry about ${listingTitle}&body=Hi! I'm interested in your ${listingTitle}. Is it still available?`;
        break;
    }
  };

  const handleImageClick = (direction: 'prev' | 'next') => {
    if (!automobile?.images.length) return;
    
    if (direction === 'prev') {
      setCurrentImageIndex((prev) => prev === 0 ? automobile.images.length - 1 : prev - 1);
    } else {
      setCurrentImageIndex((prev) => prev === automobile.images.length - 1 ? 0 : prev + 1);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !automobile) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Automobile Not Found</h2>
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

  const currentImage = automobile.images[currentImageIndex] || "/images/default.svg";
  const price = automobile.type === "rent" 
    ? `${automobile.rentPrice?.toLocaleString() || 0} XAF/day` 
    : `${automobile.price.toLocaleString()} XAF`;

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
          <h1 className="text-2xl font-bold">{automobile.title}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Images Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              {/* Main Image */}
              <div className="relative h-96 bg-gray-100">
                <img
                  src={currentImage}
                  alt={automobile.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = "/images/default.svg"; }}
                />
                
                {/* Featured Badge */}
                {automobile.featured && (
                  <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 text-sm px-3 py-1 rounded-full flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    Featured
                  </div>
                )}

                {/* Navigation Arrows */}
                {automobile.images.length > 1 && (
                  <>
                    <button
                      onClick={() => handleImageClick('prev')}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleImageClick('next')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-lg"
                    >
                      <ArrowLeft className="w-5 h-5 rotate-180" />
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail Gallery */}
              {automobile.images.length > 1 && (
                <div className="flex gap-2 p-4 overflow-x-auto">
                  {automobile.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded overflow-hidden border-2 ${
                        index === currentImageIndex ? 'border-blue-600' : 'border-gray-300'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`Image ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.currentTarget.src = "/images/default.svg"; }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
              <h2 className="text-xl font-bold mb-4">Vehicle Details</h2>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Brand:</span>
                  <span className="font-medium">{automobile.brand}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Model:</span>
                  <span className="font-medium">{automobile.model}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Year:</span>
                  <span className="font-medium">{automobile.year}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium capitalize">{automobile.type}</span>
                </div>
                {automobile.mileage && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Mileage:</span>
                    <span className="font-medium">{automobile.mileage.toLocaleString()} km</span>
                  </div>
                )}
                {automobile.fuelType && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Fuel:</span>
                    <span className="font-medium capitalize">{automobile.fuelType}</span>
                  </div>
                )}
                {automobile.transmission && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Transmission:</span>
                    <span className="font-medium capitalize">{automobile.transmission}</span>
                  </div>
                )}
                {automobile.condition && (
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Condition:</span>
                    <span className="font-medium capitalize">{automobile.condition}</span>
                  </div>
                )}
              </div>

              {/* Description */}
              {automobile.description && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{automobile.description}</p>
                </div>
              )}

              {/* Stats */}
              <div className="mt-6 pt-6 border-t flex gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{automobile.views} views</span>
                </div>
                <div className="flex items-center gap-1">
                  <MousePointer className="w-4 h-4" />
                  <span>{automobile.clicks} clicks</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Posted {new Date(automobile.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Price Card */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="text-3xl font-bold text-blue-600 mb-2">{price}</div>
              <div className="text-sm text-gray-600 mb-4">
                {automobile.type === "rent" ? "Per day" : "One-time payment"}
              </div>
              
              {/* Status */}
              <div className={`inline-block px-3 py-1 rounded-full text-sm ${
                automobile.status === 'available' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {automobile.status === 'available' ? 'Available' : automobile.status}
              </div>
            </div>

            {/* Owner Info */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Seller Information
              </h3>
              
              <div className="space-y-3">
                <div>
                  <div className="font-medium">
                    {automobile.user.name || 'Anonymous Seller'}
                  </div>
                  <div className="text-sm text-gray-600">
                    Listed on {new Date(automobile.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Contact Buttons */}
              <div className="space-y-2 mt-4">
                {automobile.user.phone && (
                  <>
                    <button
                      onClick={() => handleContactClick('phone')}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      Call Seller
                    </button>
                    <button
                      onClick={() => handleContactClick('whatsapp')}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleContactClick('email')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  Send Email
                </button>
              </div>
            </div>

            {/* Vendor Link */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="font-semibold mb-3">View More Listings</h3>
              <button
                onClick={() => router.push(`/vendor/${automobile.user.id}`)}
                className="w-full px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 transition-colors"
              >
                View All Listings by Seller
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
