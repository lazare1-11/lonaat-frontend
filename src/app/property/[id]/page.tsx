"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from "@/layouts/DashboardLayout";
import { ArrowLeft, Phone, MessageCircle, Mail, User, Calendar, MapPin, Eye, MousePointer, Star, Home, Bed, Bath, Square } from 'lucide-react';
import { apiClient } from "@/lib/apiClient";

interface PropertyDetail {
  id: string;
  title: string;
  description: string | null;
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
  updatedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
    createdAt?: string;
  };
}

export default function PropertyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (params.id) {
      fetchPropertyDetail(params.id as string);
    }
  }, [params.id]);

  const fetchPropertyDetail = async (id: string) => {
    try {
      setLoading(true);
      const response = await apiClient(`/properties-simple/${id}`);
      
      if (response.success) {
        setProperty(response.property);
        // Track view
        await apiClient(`/properties-simple/track-view/${id}`, {
          method: 'POST'
        });
      } else {
        setError('Property not found');
      }
    } catch (err: any) {
      console.error('Error fetching property detail:', err);
      setError('Failed to load property details');
    } finally {
      setLoading(false);
    }
  };

  const handleContactClick = async (type: 'phone' | 'whatsapp' | 'email') => {
    if (!property) return;

    // Track click
    await apiClient(`/properties-simple/track-click/${property.id}`, {
      method: 'POST'
    });

    const owner = property.user;
    const listingTitle = property.title;

    switch (type) {
      case 'phone':
        if (owner.phone) {
          window.location.href = `tel:${owner.phone}`;
        }
        break;
      case 'whatsapp':
        if (owner.phone) {
          const message = `Hi! I'm interested in your property: ${listingTitle}. Is it still available?`;
          window.open(`https://wa.me/${owner.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
        }
        break;
      case 'email':
        window.location.href = `mailto:${owner.email}?subject=Inquiry about ${listingTitle}&body=Hi! I'm interested in your property: ${listingTitle}. Is it still available?`;
        break;
    }
  };

  const handleImageClick = (direction: 'prev' | 'next') => {
    if (!property?.images.length) return;
    
    if (direction === 'prev') {
      setCurrentImageIndex((prev) => prev === 0 ? property.images.length - 1 : prev - 1);
    } else {
      setCurrentImageIndex((prev) => prev === property.images.length - 1 ? 0 : prev + 1);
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

  if (error || !property) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Property Not Found</h2>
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

  const currentImage = property.images[currentImageIndex] || "/images/default.svg";
  const price = property.type === "rent" 
    ? `${property.rentPrice?.toLocaleString() || 0} XAF/month` 
    : `${property.price.toLocaleString()} XAF`;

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
          <h1 className="text-2xl font-bold">{property.title}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Images Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              {/* Main Image */}
              <div className="relative h-96 bg-gray-100">
                <img
                  src={currentImage}
                  alt={property.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = "/images/default.svg"; }}
                />
                
                {/* Featured Badge */}
                {property.featured && (
                  <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 text-sm px-3 py-1 rounded-full flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    Featured
                  </div>
                )}

                {/* Navigation Arrows */}
                {property.images.length > 1 && (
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
              {property.images.length > 1 && (
                <div className="flex gap-2 p-4 overflow-x-auto">
                  {property.images.map((image, index) => (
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
              <h2 className="text-xl font-bold mb-4">Property Details</h2>
              
              {/* Key Features */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center gap-2 bg-gray-50 p-3 rounded">
                  <Home className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-600">Type</div>
                    <div className="font-medium capitalize">{property.propertyType}</div>
                  </div>
                </div>
                {property.bedrooms && (
                  <div className="flex items-center gap-2 bg-gray-50 p-3 rounded">
                    <Bed className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="text-xs text-gray-600">Bedrooms</div>
                      <div className="font-medium">{property.bedrooms}</div>
                    </div>
                  </div>
                )}
                {property.bathrooms && (
                  <div className="flex items-center gap-2 bg-gray-50 p-3 rounded">
                    <Bath className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="text-xs text-gray-600">Bathrooms</div>
                      <div className="font-medium">{property.bathrooms}</div>
                    </div>
                  </div>
                )}
                {property.area && (
                  <div className="flex items-center gap-2 bg-gray-50 p-3 rounded">
                    <Square className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="text-xs text-gray-600">Area</div>
                      <div className="font-medium">{property.area} m²</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Listing Type:</span>
                  <span className="font-medium capitalize">{property.type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="font-medium">{property.location}</span>
                </div>
              </div>

              {/* Description */}
              {property.description && (
                <div className="mt-6">
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{property.description}</p>
                </div>
              )}

              {/* Stats */}
              <div className="mt-6 pt-6 border-t flex gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{property.views} views</span>
                </div>
                <div className="flex items-center gap-1">
                  <MousePointer className="w-4 h-4" />
                  <span>{property.clicks} clicks</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Posted {new Date(property.createdAt).toLocaleDateString()}</span>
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
                {property.type === "rent" ? "Per month" : "One-time payment"}
              </div>
              
              {/* Status */}
              <div className={`inline-block px-3 py-1 rounded-full text-sm ${
                property.status === 'available' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {property.status === 'available' ? 'Available' : property.status}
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
                    {property.user.name || 'Anonymous Seller'}
                  </div>
                  <div className="text-sm text-gray-600">
                    Member since {property.user.createdAt ? new Date(property.user.createdAt).toLocaleDateString() : 'N/A'}
                  </div>
                </div>
              </div>

              {/* Contact Buttons */}
              <div className="space-y-2 mt-4">
                {property.user.phone && (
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
                onClick={() => router.push(`/vendor/${property.user.id}`)}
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
